# OFF THE RAILS: Townsfolk of the South and East

Named open-world population for four regions: **the Gilded Delta** (Grand Terminus and its outskirts),
**Mudcat Bayou**, **the Scorch** and **Hickory Hollows**. Companion to the northern and western
townsfolk file. Canon: `repo-canon/BRIEF.md`, `bible.md`, `characters.md`, `plot.md`, `barks.json`.
Every first name here was checked against `characters.md` and is unique within this file.

## How to read an entry

```
**N. Full Name** (`chr_id`) · job · voice: short voice note · first: mission id or "open world"
*One-line hook.*
- Greeting:     default ambient line when Cash interacts (honor neutral).
- High honor:   Cash's honor is +30 or more (friendlier, discounts, tips, "too decent to be an outlaw").
- Low honor:    Cash's honor is -30 or less (overcharging, threats, calling the law, tipping off bounty hunters).
- Cover:        (before the reveal in ch5_one_last_job) fires only when a gang member is in earshot; the
                delta uses bible 6.1 sizes. Townsfolk never know they are doing damage.
- Trust:        (after the reveal) fires when a gang member is present or "word gets back"; deltas are small
                (+1 to +3) and always tied to something Cash did, never to what he says.
- Gang:         flavour exchange with a named gang member in earshot; no meter effect unless stated.
- Arc:          recurring townsfolk only; beats keyed to mission ids in plot.md.
```

Location for every entry is the `###` heading it sits under; region is the `##` heading.

**Which meter applies where.** The Scorch is a Chapter 5 region, so its people mostly carry Cover lines
(the reveal happens there). Mudcat Bayou (Ch6), the Gilded Delta (Ch7) and Hickory Hollows (Epilogue)
mostly carry Trust lines. All four regions can be ridden into early in free roam; a Delta or Hollows NPC
met before the reveal uses the Cover line where one is given and otherwise falls back to greet barks.
The city is the most dangerous place in the game for Cover: half of Grand Terminus watched him being
christened.

**Writing notes.**
- Deadpan, period-plausible, PG-13 (bible 2.2). Nobody here knows they are in a comedy.
- The immigrant quarters (Tracklayers' Row, the Harbour Ward, parts of Still Afloat and Crawdad Landing)
  are written as neighbourhoods of working professionals, families and veterans of the railroad's
  construction. No accents spelled out, no stereotype gags. Their jokes come from their personalities,
  and several of them hold the H.T., and so Cash's inheritance, to account. Punch up, always.
- Lawmen in town are systemic (bible 5.5): city police and sheriffs arrest the outlaw "Cash Calloway";
  they have heard of Plunkett and find it exhausting; they have heard of Ironside and dislike it.
- Barks in `barks.json` remain the generic fallback. These lines replace them for named NPCs.

## Contents
1. The Gilded Delta: Grand Terminus (Sufficient Basin, Middling Market, the Boulevard Line, Tracklayers'
   Row, the Harbour Ward, Ample Heights, the Harrowgate Townhouse, Inkwell Lane, the Law, the Gaslight
   Parade, Saloons, Union Terminal, the Exposition, the Merchants' Quarter and Cathedral Square); the
   Delta outskirts (Good Intentions, Still Afloat)
2. Mudcat Bayou: Crawdad Landing, Stiltwater, Barely Above, Low Expectations, the Bottomfeeders' raft,
   the Back Channels
3. The Scorch: Last Resort, Fort Contrition, Red Shelf Quarry, Slim Chance, Could Be Worse, Fair Warning,
   around Mild Peril
4. Hickory Hollows: Second Thoughts, Half a Mind, Change of Heart, Neither Here Nor There, the Hollow
   Jug Society and the revenue men, the High Hollows
5. Canon additions and hand-offs
6. Named characters table and counts

---
## THE GILDED DELTA

The river splits into forty channels before it reaches the sea, and the H.T. has bought thirty-nine of
them. Smokestacks, sugar mills, shipyards, oyster beds, and at the heart of it **Grand Terminus**: the
capital of the Territory, the end of every line, and this autumn the host of the **Grand Continental
Railway Convention & Exposition**. Town-line sign: *"All lines end here."* Chalked underneath: *"So does
your money."*

Everybody in the city is talking about the Convention, and half of them are talking about the missing
heir. Bookmakers on Cathedral Square give 9 to 1 against him appearing. Every newspaper prints an
"artist's impression" of Cornelius Harrowgate IV, and every week it looks a little more like the man on
the Grim Particulars poster.

### Grand Terminus: Sufficient Basin (the canal docks)
Where the canals meet the harbour: warehouses, chandlers, coal barges, and the berth where the gang
arrives by Bottomfeeder flatboat in `ch7_the_big_city`. Fog in the morning, pelicans all day, H.T. freight
sheds painted maroon and gilt so you know whose fog it is.

**1. Philomel Vantassel** (`chr_philomel`) · harbourmistress of Sufficient Basin · voice: speaks only through a brass speaking trumpet, even indoors · first: ch7_the_big_city
*Runs four hundred berths and one trumpet; lowers the trumpet only for people she respects.*
- **Greeting:** *(trumpet)* STATE YOUR BUSINESS, YOUR BERTH, AND YOUR INTENTIONS TOWARD MY HARBOUR.
- **High honor:** *(lowers the trumpet)* You're the one who pulled the coal boy out of the basin. You can have the quiet voice. This is the quiet voice.
- **Low honor:** *(trumpet, very close)* THIS IS A WARNING. THE TRUMPET IS ALSO HEAVY.
- **Trust:** *(to the Captain, trumpet)* YOUR MAN PAID HIS BERTHING FEE IN ADVANCE. NOBODY PAYS IN ADVANCE. WHO IS HE. *(Trust +1 if Cash paid; the Captain: "We're finding out.")*
- **Arc:** `ch7_the_big_city`: bills Ophelia Gristle for the flatboat's berth and asks no questions "as long as nothing explodes". `ch7_terminus_by_night`: high honor, she swings the basin boom open for the Bottomfeeder extraction and closes it on the Ironside launch; low honor, she closes it on everyone and bills both. `ch7_through_the_wall`: something explodes; she arrives with the trumpet. Epilogue: invoices the H.T. for the Exposition wall "on principle".

**2. Cormac Delahunt** (`chr_cormac_delahunt`) · longshoreman and union talker · voice: every sentence becomes a speech, every speech ends at lunch · first: ch7_the_big_city
*Has organised the Basin's lunch break three times and lost it twice; is currently winning.*
- **Greeting:** Brother! You look like a working man. Are you getting your lunch break? Thirty minutes. It's in the law. It's not in the law. It should be in the law.
- **High honor:** You stood with the night gang when the foreman docked them. That's solidarity, brother. Here's half my sandwich. Solidarity is half a sandwich.
- **Low honor:** You look like management. Doesn't he look like management, lads? Look at the hands. That's a man who's never lifted anything heavier than a dividend.
- **Trust:** *(gang present, after the reveal)* You're HIM? The heir? *(long look)* ...Thirty minutes for lunch, the whole line, every line. Say it. *(If Cash says it: Trust +2, Deacon laughs for the first time in the chapter.)*
- **Arc:** `ch7_the_big_city`: asks Cash to carry a petition into the Convention "since you're going anyway, apparently". `ch7_roll_call`: if the petition was carried, it is read into the minutes after the ending choice in Chairman, Cousin and People's Line endings. `ep_second_thoughts`: a letter from him in the Captain's coffee can: "Thirty minutes. We got thirty-five. Don't tell anybody."

**3. Gudrun Ekdahl** (`chr_gudrun`) · ship chandler, sells rope, lamp oil and silence · voice: slow, says what she means with knots · first: ch7_the_big_city
*Ties a knot for every conversation and expects you to read it.*
- **Greeting:** *(ties a bowline)* That means I trust you. *(holds up the rope)* Don't make me tie the other one.
- **High honor:** You paid your tab early. Nobody pays their tab early. Coffee's on the stove. Take the cup with no chips.
- **Low honor:** *(ties a noose, slowly)* Purely for practice. Purely. Your tab is due.
- **Trust:** Your friend with the dynamite bought eleven fathoms of fuse and a bag of peppermints. I didn't ask. She told me anyway. For an hour.
- **Arc:** `ch7_the_big_city`: shop where the gang restocks. `ch7_union_terminal`: high honor, she has left a coil of good rope on the terminal roof ladder "for a man who might need to come down fast".

**4. Ludvig "Extra" Ekdahl** (`chr_extra`) · newsboy, Gudrun's son, 11 · voice: everything at full volume, headlines slightly wrong · first: ch7_the_big_city
*Shouts headlines that are not quite what's in the paper.*
- **Greeting:** EXTRA! EXTRA! HEIR STILL MISSING! PLUNKETT SAYS "WE NEVER NAP," SEEN YAWNING! Paper, mister?
- **High honor:** For you, free. You look just like the heir, did anybody tell you that? The drawing in the *Clarion*. Ha! Imagine!
- **Low honor:** EXTRA! OUTLAW AT THE BASIN! HE'S RIGHT HERE! HE'S RIGHT THERE! ...Paper, mister? Two cents. Four for you.
- **Cover:** *(open world before the reveal, gang present)* Mister, you're the spit of the heir in this drawing. Look! Look, lady, isn't he? *(Cover -5 unless Cash buys every paper he's holding: $0.60, Cover 0.)*
- **Arc:** Every visit, a new headline (pull from `jokes.md` news list). `ch7_terminus_by_night`: sells papers from a lamp post during the gunfight. `ch7_roll_call`: is in the gallery and is the first voice in the city to shout HEIR APPEARS!, before the *Clarion* can print it.

**5. Obed Marrish** (`chr_obed`) · keeper of the fog bell on the breakwater · voice: speaks between bell strokes · first: open world
*Rings the bell in a code only he understands and insists it says important things.*
- **Greeting:** *(rings twice)* That's "stranger on the breakwater". *(rings once)* That's "hello".
- **High honor:** *(rings three times)* That's "a good man walks the harbour". I've rung that twice in twelve years. Once was a dog.
- **Low honor:** *(rings without stopping)* That's "hide your valuables". Everybody knows that one.
- **Trust:** *(gang present)* *(rings four times, then once)* Means "rich man among friends". I made that one up this week. Didn't need it before.

**6. Captain Jerusha Pennock** (`chr_jerusha`) · master of the cargo steamer *Moderate Success* · voice: brisk, nautical, optimistic about everything except Tuesdays · first: open world
*Has run three steamers aground and sees no pattern.*
- **Greeting:** Fine day for it! For what? For anything. Except sailing. I don't sail Tuesdays. Or Fridays. Thursdays I'll think about.
- **High honor:** You'd make a fine first mate. Most of my first mates survive. All of them, recently.
- **Low honor:** I could take you out past the bar and accidentally forget to bring you back. It happens. It's happened.
- **Trust:** Your Captain's no captain, you know. Not a real one. *(beat)* Neither am I. Don't tell her I told you. Don't tell her I said she's good at it.

**7. Wendell Plumtree** (`chr_wendell`) · H.T. customs and tariff officer · voice: officious, declares things · first: ch7_the_big_city
*Asks every arrival whether they have anything to declare, and means it spiritually.*
- **Greeting:** Anything to declare? Goods, livestock, spirits, feelings? Feelings are taxed at four per cent.
- **High honor:** Nothing to declare and a clean conscience. That's a rare cargo. I'm waiving the feelings tax.
- **Low honor:** I'll need to search the horse. And the saddle. And the hat. Especially the hat. Men like you keep things in hats.
- **Cover:** *(early free roam, gang present)* Funny, sir. The last gentleman who held his papers like that was a Harrowgate. They hold everything like it's being handed to them. *(Cover -2)*

**8. Dorinda Quarles** (`chr_dorinda`) · rope-walk spinner · voice: low, certain, twists hemp as she talks · first: open world
*Reads people's troubles in how they stand, and is right too often to be comfortable company.*
- **Greeting:** You're carrying a weight, mister. Rope doesn't lie, and neither do shoulders.
- **High honor:** You're lying to people who love you. You'll make it right. I can see the knot loosening.
- **Low honor:** That's a rope that's going to break. *(points the hemp at him)* You. You're the rope.
- **Trust:** *(after the reveal)* Ah. The weight's off. Different weight now. Heavier, but you're carrying it with both hands. That's better.

**9. Otho Twelvetrees** (`chr_otho`) · rat-catcher of the Basin, partner to a ferret named Mrs. Pettigrew · voice: proud of her work, takes the credit · first: open world
*Mrs. Pettigrew does all the work. Otho gives the speeches.*
- **Greeting:** Mrs. Pettigrew says good afternoon. She's working. She's a professional. Don't touch her, she bills by the minute.
- **High honor:** She's rolled over. That means she trusts you, or she's found a biscuit. Either way, an honour.
- **Low honor:** Mrs. Pettigrew, sic him. *(nothing)* ...She doesn't sic. But think how it'd feel if she did.
- **Trust:** Your Hob fellow sat with her an hour. Gave her a middle name. Mrs. Pettigrew Lavinia. She's insufferable now.

**10. Lysander Mote** (`chr_lysander_mote`) · dockside philosopher, sits on Bollard 14 · voice: unhurried, rates everything out of ten · first: open world
*Has watched every vessel arrive for nineteen years and rates them, and their passengers, out of ten.*
- **Greeting:** Flatboat. Six out of ten. Good lines, poor company. Present company excepted. Seven.
- **High honor:** You. Nine. Lost a point for the hat. Everybody loses a point for the hat.
- **Low honor:** Two. And one of those is for the horse.
- **Trust:** I gave your whole gang a four when you landed. They're up to a seven. You're the reason. Don't get proud; you started at a three.

**11. Comfort Okonjo** (`chr_comfort`) · freight clerk at the H.T. Basin freight office · voice: precise, dry, never looks up from the ledger · first: ch7_the_big_city
*Knows every crate that ever crossed the Basin; has noticed that Ironside's crates are lying.*
- **Greeting:** Bill of lading? Form Forty-Two. Sign here. And here. And here, which is the form saying you signed the others.
- **High honor:** Between us. Forty crates of "Exposition Bunting" came in for Ironside. Bunting doesn't weigh ninety pounds a crate. Bunting doesn't clink.
- **Low honor:** Form Forty-Two-B: complaints. Here. I hope it gives you a paper cut.
- **Trust:** Your treasurer used to work at the Savings & Trust, didn't he? I recognise the handwriting on the crate receipts. *(Hands over a receipt signed V. Stokes. Flags `virgil_receipt` for `ch7_the_courthouse`.)*
- **Arc:** `ch7_the_big_city`: high honor, she shows Cash the bunting manifest; low honor, he must steal it (optional stealth). The manifest marks every Ironside cache used in `ch7_terminus_by_night`. `ch7_union_terminal`: tells Cash which platform the last crates went to (the Ironside armoury van). Epilogue (Cousin or People's Line): Winnie hires her to run H.T. freight.

**12. Barnabas Twine** (`chr_barnabas`) · the Pelican Man · voice: affectionate about birds, vague about property · first: open world
*Has trained eleven pelicans to steal hats and calls it "a recycling service".*
- **Greeting:** Lovely hat. Hold it tight. The gentlemen of the air are about.
- **High honor:** I've told the birds you're off limits. They'll take everybody's hat but yours. Professional courtesy.
- **Low honor:** *(whistles)* Gentlemen! The big one! Take the big hat!
- **Trust:** *(if Cash has been Plunketted that day)* Your hat smells of bay rum and starch. The birds won't touch it. They have standards.

**13. Mother Amarantha Lusk** (`chr_amarantha`) · runs the Basin Soup Kitchen · voice: kind, commanding, never asks twice · first: open world
*Feeds two hundred dockers a night and drafts anyone who stands still into ladling.*
- **Greeting:** You've got two hands. Take a ladle.
- **High honor:** Three hours on the ladle and not a word of complaint. Come back tomorrow. Bring the big gentle one with the horse notebook.
- **Low honor:** You can eat. Everybody eats here. But you're ladling after. Penance is served in portions.
- **Trust:** *(gang present)* He ladled like he'd been taught to serve at table. Elbows in, no drips. Somebody taught him that. *(Dee, quietly: "Somebody did.")*
- **Arc:** `ch7_the_big_city` side activity (ladling, a serving minigame). Epilogue (Chairman, high honor): the soup kitchen has a new roof and a brass plaque that just says "FROM A FRIEND". She hates the plaque.

### Grand Terminus: Middling Market (the covered market)
Wet stone, ice, shouting, and the best seafood in the Territory under an iron roof the H.T. built and
then charged rent for. The `ch7_terminus_by_night` chase can cut through it.

**14. Oona Garrity** (`chr_oona`) · fishmonger, "Queen of the Redfish" · voice: loud, warm, merciless · first: ch7_the_big_city
*Can gut a fish, sell it, and insult you in one motion.*
- **Greeting:** Redfish! Mullet! Fresh opinions! What'll it be, love?
- **High honor:** Best snapper on the ice for the gentleman with the good heart. On the house. Don't tell the redfish.
- **Low honor:** Best I've got for you is the eye of a mullet. It's looking at you. It knows.
- **Trust:** Your Captain haggled me down to cost and then tipped me the difference. I've never been so confused. I like her.
- **Arc:** `ch7_the_big_city`: lets Cash hide behind her stall from a Tuttle team. `ch7_terminus_by_night`: high honor, she flings fish at Ironside gunmen as Cash runs the market aisle (a scripted cover moment); low honor, at Cash. Epilogue: sends a crate of smoked mullet to Second Thoughts "for eating, and for throwing".

**15. Cato Ferrand** (`chr_cato`) · oysterman · voice: calm, quick hands, counts in his sleep · first: open world
*Opens oysters so fast people assume he has a past. He has a past. It is also oysters.*
- **Greeting:** Oyster? Opened nine thousand today. I'll open ten thousand before I sleep, and then I'll count them in my sleep.
- **High honor:** Found a pearl. Little one. You look like a man who'd give it to someone. Here.
- **Low honor:** You get the oyster with the sand. All the sand. It's very sandy.
- **Cover:** *(early free roam, gang present)* You ate that without the fork and the lemon. Good. Last fella in a coat like yours asked for a "proper oyster fork". *(If Cash flinches at "proper": Cover -2.)*

**16. Widow Bathsheba Nunn** (`chr_bathsheba`) · eel seller · voice: grandmotherly about eels · first: open world
*Loves every eel she sells and introduces them by name.*
- **Greeting:** This is Montmorency. He's a fine eel. He wants a good home.
- **High honor:** You may have Montmorency. Treat him kindly. Don't let him near a pie.
- **Low honor:** You're getting the angriest eel I have. His name is Recompense.

**17. Mordecai Pell** (`chr_mordecai_pell`) · market auctioneer · voice: so loud the pelicans fall silent · first: open world
*Auctions the morning catch in a voice that rattles the iron roof.*
- **Greeting:** CRATE OF SHRIMP! WHO'LL GIVE ME TWO? TWO! I HEAR TWO FROM NOBODY!
- **High honor:** SOLD TO THE GENTLEMAN WITH THE GOOD HEART FOR A SONG! ...Hum something. That's the price.
- **Low honor:** SOLD TO THE OUTLAW FOR TRIPLE! He didn't bid. He's paying anyway.
- **Cover:** *(early free roam, gang present, if Cash bids)* SOLD TO THE GENTLEMAN WHO BIDS WITH ONE FINGER LIKE AT A HORSE SALE IN BUTTERMILK! *(Cover -5)*

**18. Dulcie Fenn** (`chr_dulcie`) · ice delivery girl, 14 · voice: breathless, proud · first: open world
*Carries blocks of ice nearly her own size and won't let anybody help.*
- **Greeting:** Mind out! Cold coming through!
- **High honor:** Fine. You can carry ONE. Because you asked nice. Don't get used to it.
- **Low honor:** Mind out or this goes on your feet. It's a very cold block. It's a very heavy block.

**19. Inspector Reuel Smallwood** (`chr_reuel`) · market inspector of weights and freshness · voice: sniffs before he speaks · first: ch7_the_big_city
*Judges fish by nose and has never been wrong. Judges people the same way.*
- **Greeting:** *(sniffs)* Two days on a flatboat. Bayou mud. And, faintly... lavender. Bathed in a private railway car, did we?
- **High honor:** *(sniffs)* A clean conscience. Rarer than clean fish.
- **Low honor:** *(sniffs)* Something's off. Gunpowder, guilt, and horse. Mostly guilt.
- **Cover:** *(Scrubbed status active, gang present)* Bay rum, starch, French soap, eleven-dollar talc. Sir, you smell like a bank holiday. *(Cover -5. Rescue line: "...Fell in a barber's.")*

**20. Achille Broussard** (`chr_achille_broussard`) · crab seller · voice: always mid-chase · first: open world
*Every crab he has ever owned has escaped at least once. He knows them all by sight.*
- **Greeting:** Crab? Hold on. HOLD ON. Come back here, Lord Pinch!
- **High honor:** You caught the Duchess! Nobody catches the Duchess. Keep her. She needs a firm hand and a long walk.
- **Low honor:** I'm setting the crabs on you. They've been training. They've been training for years.

**21. Benedetta Russo** (`chr_benedetta`) · runs the coffee stall at the market gate · voice: impatient, affectionate, never stops pouring · first: open world
*Makes coffee strong enough to stand a spoon in; considers a request for cream a personal remark.*
- **Greeting:** Coffee. Black. Five cents. There's no other kind.
- **High honor:** For you, the second pot. The second pot is for people I like. It's the same pot. I pour it with feeling.
- **Low honor:** Ten cents. The extra is for your face.
- **Cover:** `[HABIT CHECK: "A little cream, warmed, in a cup with a saucer, if you have it?" / "Black." | -2]` Benedetta: "A SAUCER?" *(the whole stall turns to look)*

### Grand Terminus: The Boulevard Line (trams on the Grand Boulevard)
Electric trams down the Grand Boulevard from Union Terminal to the Exposition gates, plus the old horse
cars on the river streets. `ch7_terminus_by_night` ends with a runaway tram down this line into the
fireworks rehearsal.

**22. Conductor Ozias Merriweather** (`chr_ozias_merriweather`) · conductor of the Number 4 Boulevard car · voice: announces stops with grave ceremony, including stops that don't exist · first: ch7_the_big_city
*Has called the same eleven stops for twenty years and adds a twelfth when he feels the passengers need it.*
- **Greeting:** Next stop, Cathedral Square. Then the Exposition. Then, if we're lucky, Contentment. Fares, please.
- **High honor:** No fare for you, sir. You gave your seat to a lady with a goose.
- **Low honor:** Next stop: the Fourth Precinct. I'm not joking. I'll stop there special.
- **Trust:** *(gang aboard)* All of you on one fare? ...Next stop: Family. It's not on the line. It's a nice stop.
- **Arc:** `ch7_the_big_city`: the tram tour of the city. `ch7_terminus_by_night`: Ironside take his car; he stays on the back step announcing every stop at full volume while bullets fly, and his announcements double as enemy callouts ("NEXT STOP, TWO GUNMEN, LEFT SIDE"). Epilogue: retires; in People's Line, rides Cash's train as a passenger and announces the stops it overshoots.

**23. Kasimir Dudek** (`chr_kasimir`) · motorman (driver) of the Number 4 car · voice: nervous, devout about the controller handle · first: ch7_the_big_city
*Has never let go of the controller handle in eleven years, including at lunch.*
- **Greeting:** Don't talk to the motorman. It's on the sign. I'm allowed to talk to you, though. Hello.
- **High honor:** You held the strap with both hands and didn't sway. Proper passenger. You'd be surprised how few.
- **Low honor:** If you stand there I'll brake hard. I'm not supposed to. I'll say it was a cow.
- **Arc:** `ch7_terminus_by_night`: he is the driver Ironside threaten in the main choice. If Cash jumps to save him (honor +5), Kasimir lets go of the controller handle for the first time in eleven years to shake his hand, which is why the tram runs away. Epilogue: if saved, the Boulevard Line has renamed car 4 *The Calloway*. Kasimir still won't let go of its handle.

**24. Linnet Swales** (`chr_linnet`) · pickpocket of the Boulevard Line, junior member of the Velvet Hand · voice: sweet, quick, already gone · first: ch7_the_big_city
*Picks pockets on the tram and gives things back if she likes your face.*
- **Greeting:** Lovely evening. Oh, you dropped your watch. Into my hand.
- **High honor:** Here's your purse back, and the other fella's. He was rude to me.
- **Low honor:** I've got your cufflink and I'm keeping it. It's very nice. Too nice. Where'd an outlaw get a cufflink with a winged train on it?
- **Trust:** *(to Pip)* Here's your slingshot back. You've got good hands, you know. Wasted on honesty.
- **Arc:** `ch7_the_big_city`: she is the pickpocket who lifts Pip's slingshot. `ch7_the_velvet_hand`: returns it, with a better rubber, and works the lounge with Cash. `ch7_union_terminal`: high honor, she lifts the keys off the Ironside man guarding Lettie and the Captain and drops them in Cash's coat. Epilogue: Pip writes to her. She writes back. Neither letter is in their own name.

**25. Inspector Wolcott Thrale** (`chr_wolcott`) · Boulevard Line ticket inspector · voice: holds every ticket to a magnifying glass · first: open world
*Believes every ticket is a forgery until proven otherwise, and is rarely proven otherwise.*
- **Greeting:** Ticket. *(magnifying glass)* Suspicious ink. Suspicious paper. Suspicious hand.
- **High honor:** Your ticket is genuine. I'm almost disappointed. Carry on.
- **Low honor:** FORGERY. Possibly. Probably. I'm calling it forgery.
- **Trust:** *(if Pratt is present)* This one's a forgery. A very good one. Who did this? I'd like to shake his hand and then arrest him.

**26. Violetta Mancuso** (`chr_violetta`) · flower seller, rides the trams all day · voice: sing-song, pins first, prices later · first: open world
*Pins a flower on everyone and charges only the rude.*
- **Greeting:** A carnation for your coat? Free, if you're nice.
- **High honor:** The rose. The best one. For the boy with the good heart.
- **Low honor:** The dandelion. That's a dollar.
- **Cover:** *(early free roam, gang present)* Oh, you wear it on the LEFT lapel, sir, just like the gentlemen on the Heights do. *(Cover -2.)*

**27. Miss Columbine Abbott** (`chr_columbine_abbott`) · ticket clerk at the Boulevard depot · voice: answers every question with a page number · first: open world
*Has memorised the timetable and will not paraphrase it.*
- **Greeting:** Your question is answered on page four of the timetable.
- **High honor:** For you, I'll read page four aloud. It's lovely. There's a footnote.
- **Low honor:** Page four. You can read. Read it.
- **Cover:** *(early free roam, gang present)* You read the whole timetable upside down from across the counter, sir. Only engine men and directors can do that. *(Cover -5; rescue: "Used to sweep a depot.")*

**28. Sotirios Kallas** (`chr_sotirios`) · overhead-wire lineman for the electric trams · voice: genuinely frightened of electricity, explains it wrongly with confidence · first: open world
*Maintains the wires for the city's new electric trams and believes the electricity can hear him.*
- **Greeting:** Don't touch the pole. Don't look at the wire. It knows when you're looking.
- **High honor:** You held the ladder and didn't once ask me what electricity is. Thank you. Nobody knows. That's the secret.
- **Low honor:** Stand under the wire. Go on. It's harmless. *(it is harmless; he still flinches)*

**29. Peleg Ashby** (`chr_peleg`) · sandwich-board man for the bookmakers · voice: chants the odds · first: ch7_the_big_city
*Walks the Boulevard wearing the heir's odds on his chest and back, updated in chalk.*
- **Greeting:** WILL THE HEIR APPEAR? NINE TO ONE AGAINST! Bets on Cathedral Square, gentlemen!
- **High honor:** Between you and me, sir, I put a dollar on the heir. I like a long shot. Feels like a kindness.
- **Low honor:** Odds on YOU appearing in front of a judge are two to one on. I'd take that.
- **Arc:** His board tracks the chapter. `ch7_the_big_city`: 9 to 1. After `ch7_measured`: 6 to 1 ("HEIR SEEN BEING MEASURED"). After `ch7_terminus_by_night`: 20 to 1. After `ch7_through_the_wall`: the board just says "WELL". `ch7_roll_call`: he faints on the gallery stairs (see joke_news 20).

### Grand Terminus: Tracklayers' Row
The long street between the rail yards and the river where the families of the men who built the H.T.
live: Chinese, Irish, Black, Italian and Mexican households who came for the railroad, laid it, and
stayed. Benevolent association halls, a chapel, a noodle house, a boarding house, a night school, a
weekly newspaper in two languages. Nobody on the Row is impressed by the name Harrowgate. Several of
them have invoices for it.

**30. Kwan Shiu-Ming** (`chr_shiuming`) · retired track foreman, keeper of the Row's benevolent association hall · voice: dry, patient, quietly funny; lets silences work · first: ch7_the_big_city
*Laid the H.T. mainline through the Hollerhorn cuts forty years ago and remembers every mile and every man.*
- **Greeting:** Another young man in a big hat. The hat doesn't hide much. Sit. There's tea.
- **High honor:** You listened to an old man for an hour without looking at the door. Your family never learned that. Come back tomorrow; I'll tell you about the Frostbite tunnel.
- **Low honor:** I built the line you rob, son. My crew blasted the cuts with their own hands. Go rob something nobody built.
- **Trust:** *(to Deacon, gang present)* You laid the Big Lonesome stretch? Sit down, brother. *(They talk; Cash is not invited. Trust +2 if Cash pours the tea without being asked.)*
- **Arc:** `ch7_the_big_city`: optional visit; he tells Cash what the mainline cost in lives, the first time Cash hears the number from someone who counted. `ch7_terminus_by_night`: high honor, the association hall shelters the gang for the night; low honor, the doors stay shut. `ch7_roll_call`: if Cash carried Oi-Lin's filing (below), Kwan is in the gallery and nods once. Epilogue (People's Line): sits on the People's Line's first board, and votes against everything Cash proposes "to keep him honest".

**31. Kwan Oi-Lin** (`chr_oilin`) · law clerk, studying for the bar at night; Shiu-Ming's granddaughter · voice: crisp, amused, devastatingly prepared · first: ch7_the_big_city
*Has filed a back-pay suit against the H.T. on behalf of eleven hundred track workers. It has been "under review" for nine years.*
- **Greeting:** If you're from the railroad, the answer is still no, we will not settle for a fruit basket.
- **High honor:** You read the filing? All of it? Nobody from the railroad reads the filing. Sit down. Do you want tea or do you want the appendix?
- **Low honor:** I could sue you too. I'd win. I have a great deal of free time on Sundays.
- **Trust:** *(after the reveal)* You're the heir. *(beat)* Excellent. You're named in the suit. Please sign here to acknowledge service.
- **Arc:** `ch7_the_courthouse`: her filing sits in the records hall Cash sneaks through; a high-honor Cash can take it (flag `backpay_filing`). `ch7_roll_call`: in Chairman (high honor), Cousin and People's Line endings, the filing is the first item of new business. Epilogue: the H.T. settles in full; she becomes its first in-house counsel and sues it again immediately, on a technicality, for practice.

**32. Lam Siu-Wan** (`chr_siuwan`) · owner of the Long Table noodle house · voice: never sits, never forgets an order · first: open world
*Runs the busiest kitchen on the Row and remembers every regular's order for life, including orders they haven't made yet.*
- **Greeting:** You want the same as last time? You've never been here. You want the same as next time, then.
- **High honor:** Extra bowl for the polite one. You eat like a man who's been on a horse for a month and a boat for a week.
- **Low honor:** You can eat. You can pay double. If you complain, you can wash a bowl.
- **Trust:** *(gang present)* Your cook came in the kitchen and told me my broth was "a different stew". I think that's a compliment. She cried a little.

**33. Nuala Keogh** (`chr_nuala`) · boarding-house keeper, widow of a track-gang ganger · voice: strict, fast, rules recited like scripture · first: open world
*Runs the cleanest boarding house on the Row and the only one with a written constitution.*
- **Greeting:** Boots off. Hat off. Guns in the umbrella stand. Rule four: no robbing the other boarders.
- **High honor:** You held the door for my mother and carried the coal without being asked. You may have the room with the window.
- **Low honor:** No room. Not for you. The room without a window is also full. Of my opinion of you.
- **Trust:** Your Captain has a constitution too? Unratified? *(scandalised)* Mine was ratified in an afternoon. Send her round.

**34. Solomon Ashworth** (`chr_solomon_ashworth`) · retired H.T. sleeping-car porter, twenty-two years on the family car · voice: impeccable, unhurried, the most dignified man in the city · first: ch7_the_big_city
*Served three generations of Harrowgates their breakfast at sixty miles an hour and organised the porters' brotherhood in his spare time.*
- **Greeting:** Good afternoon. You stand like a man waiting for someone to take his coat. Nobody's going to. This is the Row.
- **High honor:** You've learned to carry your own bag. I watched you do it from the corner. Took you long enough. I'm proud of you, and I've no right to be.
- **Low honor:** I carried your grandfather's bags, your father's bags and yours, aged six, asleep. I won't carry this.
- **Cover:** *(early free roam, gang present)* Good afternoon, young sir. Still take your eggs at three and a half minutes? *(Cover -10; Cash's only out is the Deflect answer: "...Four.")*
- **Trust:** *(gang present)* He tipped. Every time. Even aged six. A silver dollar, solemn as a bishop. Didn't know what it was worth. Knew it was owed.
- **Arc:** `ch7_the_big_city`: recognises Cash at the Row and says nothing until asked. `ch7_through_the_wall`: he rode the *Iron Sovereign* as porter on its first run; he tells Nell where the throttle sticks ("third notch, and she's sulky in the rain"). Epilogue: in every ending he is offered a seat on something. He accepts only the People's Line, as Chief of Courtesy.

**35. Raffaele Conte** (`chr_raffaele`) · stonemason and carver · voice: passionate, offended by bad stone · first: open world
*Carved the winged-locomotive crest over Union Terminal's doors and has hated it every day since.*
- **Greeting:** You see the crest over the station? Mine. The wings are wrong. They made me do the wings wrong.
- **High honor:** For you, I'll tell the secret. Under the left wing, very small, I carved my wife's name. The H.T. paid for it. She loves it.
- **Low honor:** Stone lasts. Men like you don't. I'll carve something for your stone. Something short.
- **Trust:** *(after the reveal)* You. You're the crest. *(looks him up and down)* The wings are wrong on you, too.

**36. Doña Refugio Alcalá** (`chr_refugio`) · runs a tortillería and the Row's lending circle · voice: warm, exact, keeps accounts in her head · first: open world
*Knows every family on the Row's debts to the H.T. company store to the cent, and has paid off forty of them.*
- **Greeting:** Tortillas, ten cents the dozen. Advice is free. Credit is a conversation.
- **High honor:** You paid the Ochoa family's store bill and didn't leave a name. Everybody knows it was you. Nobody leaves a name on the Row except in the circle book. Your name's in the circle book now.
- **Low honor:** I've seen men like you take from families like these for thirty years. You do it with a gun. They did it with a ledger. Same hands.
- **Trust:** Your treasurer, the nervous one. Before he left you. He came here to borrow four dollars. I said no. *(beat)* I'm sorry now. Maybe he'd have stayed.

**37. Ho Wai-Kuen** (`chr_waikuen`) · teacher at the Row's evening school · voice: sharp, patient, very funny, marks everything · first: open world
*Teaches English to adults and arithmetic to everyone; grades the outlaws' wanted posters for spelling.*
- **Greeting:** You're late. Everybody's late. Sit at the back.
- **High honor:** Stay and help with penmanship. You write a very good hand. A very expensive hand.
- **Low honor:** You disrupted my class. Lines: "I will not rob trains." One hundred times. In the good hand.
- **Cover:** *(early free roam, gang present, if Cash helps)* Your Latin is perfect and your arithmetic is a disgrace. That's what money does to a boy. *(Cover -5)*
- **Trust:** *(Lettie present, after `ch6_rain_check`)* You. The tall woman. You write beautifully. Why are you sitting at the back? *(Lettie moves forward one row. Trust +1.)*

**38. Chiu Ka-Fai** (`chr_kafai`) · messenger boy, 10, fastest runner in the city · voice: haggles like a banker · first: ch7_the_big_city
*Runs notes across Grand Terminus and charges by the block, the hill and the social standing of the recipient.*
- **Greeting:** Message? Ten cents a block. Fifteen uphill. Twenty if it's to a rich person, because they never tip.
- **High honor:** For you, a nickel a block. You always say thank you. Rich people never say thank you.
- **Low honor:** Fifty cents a block. You look like you get chased. I'm charging for danger.
- **Trust:** *(after the reveal)* You're RICH? *(recalculates)* You owe me forty cents back-dated.
- **Arc:** `ch7_the_big_city` onward: the courier between the gang and Cash whenever they're split (a mission-giver for city errands). `ch7_mother`: carries Honoria's note to the gang ("He is with his mother. He will be late. He is always late. H.H."). `ch7_union_terminal`: brings the Captain word of where the hostages are held. Epilogue: runs his own delivery firm with four boys and a bicycle.

**39. Dr. Fung Sau-Ying** (`chr_sauying`) · physician and licensed pharmacist · voice: brisk, unshockable, tired of being asked for miracles · first: ch7_the_big_city
*Licensed in two traditions and three languages; patches up whoever is carried through her door, outlaw or Ironside.*
- **Greeting:** Yes, the licence is real. Yes, both of them. No, nothing here makes you invisible.
- **High honor:** Ginger for your stomach. You've been eating rich food again. Your liver is very cross with your family.
- **Low honor:** Bitter melon tea. For you. It suits your temperament.
- **Trust:** *(after `ch7_terminus_by_night`)* Your agent friend in your clothes. The one nobody looks at. I looked at him. Two cracked ribs. He thanked me for noticing him more than for the ribs.
- **Arc:** `ch7_terminus_by_night` aftermath: treats Barty Finch and any wounded gang member. Epilogue: the clinic has a new wing in every ending except Chairman (low honor).

**40. Mak Chi-Yuen** (`chr_chiyuen`) · printer and editor of *The Tracklayers' Weekly* (English and Chinese) · voice: ink to the elbows, delighted by facts · first: ch7_the_big_city
*Runs the only paper in the city that reports what the H.T. actually does.*
- **Greeting:** Careful, the ink's wet. Everything here is wet. News doesn't dry.
- **High honor:** I'll print a story about an outlaw who returns stolen wages. My readers will think I made it up. My readers are right not to trust me; that's why they read me.
- **Low honor:** I printed your face. Small. Page six, under the shipping news. Where it belongs.
- **Trust:** *(if `ledger_delivered`)* Somebody left a copy of a ledger on my press at four in the morning. Very neat handwriting. The ledger, not the note. The note was dreadful.
- **Arc:** `ch7_the_big_city`: has already printed the story connecting Ironside's payroll to the Marshal task force; nobody uptown reads it. `ch7_the_courthouse`: his back issues are evidence Bligh can cite. Epilogue: Opaline Fairbanks's accurate final instalment is printed on his press.

**41. Malachy Sheedy** (`chr_malachy`) · retired H.T. powder man, deaf from blasting · voice: shouts everything, misses half · first: open world
*Blasted every cut from the Delta to the Hollerhorns and can feel a charge go off three streets away.*
- **Greeting:** WHAT? NO. I SAID WHAT. AFTERNOON.
- **High honor:** YOU'RE ALL RIGHT. YOU TALK LOUD AND CLEAR. LIKE A FOREMAN. A GOOD ONE. THERE WAS ONE.
- **Low honor:** I'VE SEEN MEN LIKE YOU GO UP WITH A BAD FUSE. NOT A THREAT. A MEMORY.
- **Trust:** *(Goldie present)* *(Goldie and Malachy shout about nitroglycerin for four minutes. Both are delighted. Cash is not invited. Trust +1.)*

**42. Mother Zipporah Hale** (`chr_zipporah`) · leads the Bethel choir on the Row · voice: deep, slow, has never needed to raise it · first: open world
*Her choir sings for every track worker's funeral in the city, unpaid, and the H.T. has never sent flowers.*
- **Greeting:** Evening, child. Choir's at seven. You can sing or you can listen. Listening is harder.
- **High honor:** You stood at the back of Brother Quaye's funeral with your hat off the whole hour. You don't know him. That's why it counted.
- **Low honor:** I've buried men your railroad killed and men your gun killed. They go in the same ground.
- **Trust:** *(Amos and Absalom present)* Those twins can play, but they can't agree. Bring them Sunday. I'll teach them to agree. *(The Ballad's final verse gets a harmony in the epilogue if they went.)*

### Grand Terminus: The Harbour Ward
Fishing families and ship trades along the south wharves: Portuguese, Filipino, Basque, Greek and Jewish
households, chart shops, coffee houses, sail lofts, a watchmaker, and a harbour pilot who claims the
only water in the Delta the H.T. doesn't own.

**43. Joaquim Faria** (`chr_joaquim`) · owner of the fishing boat *Saint and Sardine* · voice: cheerful, credits everyone but himself · first: open world
*Has the luckiest boat in the harbour and credits a carved saint, a cat and his wife, in that order. His wife credits the cat.*
- **Greeting:** Good catch today. The saint was happy. The cat was happy. My wife was VERY happy.
- **High honor:** You want to come out on the boat? You'll bring luck. I can tell. The cat likes you.
- **Low honor:** The cat hissed. Off the boat. Off the wharf. Off my half of the harbour.
- **Arc:** `ch7_terminus_by_night`: high honor, his boat is the decoy that draws the Ironside launch away from the Bottomfeeder extraction.

**44. Teodoro Lacson** (`chr_teodoro`) · ship's carpenter turned furniture maker · voice: proud, quiet, offended by creaks · first: open world
*Builds chairs that never creak and takes it personally when one does.*
- **Greeting:** Sit. Hear that? Nothing. That's craftsmanship.
- **High honor:** Here. A stool. Your gang sits on crates? Shameful. Take it. Take two.
- **Low honor:** You don't sit in my chairs. You can stand. Standing is free.
- **Trust:** Your Captain sat in my good chair and said "Step Twelve." I don't know what it means but the chair didn't creak. That means she means it.

**45. Garbiñe Arrieta** (`chr_garbine`) · Basque boarding-house keeper · voice: commands in sequence · first: open world
*Feeds thirty sheepherders off the ships every night and tolerates nobody's nonsense.*
- **Greeting:** Boots off. Sit. Eat. Talk later. In that order.
- **High honor:** You washed your own plate. You've never washed a plate in your life, I could see it, but you did it. Second helping.
- **Low honor:** Eat standing up. Outside. With the dog.
- **Cover:** *(early free roam, gang present)* `[HABIT CHECK: waits for the hostess to lift her fork / eats | -2]` Garbiñe: "Who taught this one to wait? Nobody waits here. Eat!"

**46. Kyriakos Doukas** (`chr_kyriakos`) · keeps the Ward coffee house · voice: theatrical loser at backgammon · first: open world
*Has lost at backgammon every night for eighteen years to the same old man and says tomorrow is his night.*
- **Greeting:** Coffee, sit. Tonight I beat him. Tonight is my night.
- **High honor:** You play? Play him for me. If you win, coffee free for a year. If you lose, also free. I like company in losing.
- **Low honor:** You have a face like a bad roll of the dice. Double ones. Sit somewhere else.

**47. Hirsch Liebmann** (`chr_hirsch`) · watchmaker and jeweller's repairer · voice: precise, kind, reads objects like letters · first: ch7_the_big_city
*Repairs every watch in the Ward and knows where each one came from by the movement.*
- **Greeting:** Your watch runs fast. People with fast watches are usually running from something.
- **High honor:** I'll clean it for nothing. Gold. Swiss movement. Engraved inside: "C.P.H. IV, on his Confirmation." Interesting watch for a man called Calloway.
- **Low honor:** Your watch is stolen. Or not. Either way, I'm charging double.
- **Cover:** *(early free roam, gang present, if Cash hands over the heirloom watch)* "C.P.H." Somebody's initials. Somebody very important, with a very good watch. *(Cover -10 unless Cash uses Blame: "Took it off a banker.")*
- **Arc:** `ch7_the_big_city`: if Cash still carries heirlooms (see Séverine's offer), Hirsch values them honestly, which Séverine never does. `ch7_union_terminal`: high honor, he has synchronised the terminal's great clock with the Convention's gavel clock at Nell's request, so the gang knows exactly how long they have.

**48. Leonora Abad** (`chr_leonora_abad`) · chart maker, runs a map shop · voice: brisk, takes errors personally · first: ch7_the_big_city
*Sells charts of every coast and corrects the H.T.'s city maps in red from the men who dug the drains.*
- **Greeting:** Maps. Sea charts, river charts, city plans. The city plans are wrong. I've corrected them.
- **High honor:** For you, the real one. With the old storm drains and the courthouse coal chute marked. Don't tell the city.
- **Low honor:** That map is two dollars. The correct one is not for sale to you.
- **Arc:** `ch7_the_courthouse`: high honor, her map shows the coal chute into the records hall (an alternate stealth entry); low honor, Cash must find it by trial and error.

**49. Anatole Desrosiers** (`chr_anatole`) · harbour pilot, brings ships over the bar · voice: grand, maritime, claims the sandbar as his estate · first: open world
*Has brought every steamer over the Delta bar for thirty years and considers the bar his own.*
- **Greeting:** The H.T. owns the river, the wharves, the cranes and the sky. The bar is mine. Mind my sand.
- **High honor:** If you ever need to leave this city by water quietly, ask for me. The bar does what I say.
- **Low honor:** The bar has drowned better men. I'll introduce you.
- **Trust:** *(Nell present)* Your driver asked how fast the tide runs over the bar, to the second. I told her. She wrote it down. She's terrifying. Marry her to a locomotive.

### Grand Terminus: Ample Heights
The city's hill of money: marble, gaslamps, hedges trimmed into locomotives, the Railway Club, and the
Harrowgate townhouse. Everyone here met Cornelius as a boy and remembers him as "the boy the Ashbury girl
bit". Most of them address him as Cornelius or Mr. Harrowgate, and before the reveal that is a Cover
hazard at all times.

**50. Mrs. Bellamira Dunstan-Hythe** (`chr_bellamira`) · chair of the Exposition Ladies' Floral Committee · voice: campaign general of centrepieces · first: ch7_the_big_city
*Has arranged eleven thousand chrysanthemums into a life-size locomotive for the Convention and will not be distracted by a gunfight.*
- **Greeting:** Cornelius! Darling! You'll be seated beside my chrysanthemum engine. It's a great honour. For the engine.
- **High honor:** You complimented the engine's cowcatcher. Nobody notices the cowcatcher. I've had it renamed after you.
- **Low honor:** You've been seen at the docks, in a hat, with persons. I've had you moved behind the ferns.
- **Cover:** *(early free roam, gang present)* CORNELIUS! *(Cover -10. Cash's Blame answer: "Cornelius is the sleepy one, ma'am. Over there." Corny turns his head.)*
- **Arc:** `ch7_the_velvet_hand`: is at the Railway Club dinner and keeps steering Cash toward her daughter. `ch7_through_the_wall`: the *Iron Sovereign* comes through the Palace wall straight through the chrysanthemum engine. `ch7_roll_call`: she continues arranging the wreckage during the gunfight.

**51. Miss Persephone Dunstan-Hythe** (`chr_persephone`) · debutante, would-be balloonist · voice: brisk, bored with men, delighted by weather · first: ch7_the_velvet_hand
*Her mother's second choice for him after the Ashbury engagement; she would rather marry the sky.*
- **Greeting:** Let's be clear, Mr. Harrowgate. I'm not marrying you. I'm marrying a hydrogen balloon.
- **High honor:** You're all right. If you ever run away again, take me as far as the Exposition balloon field.
- **Low honor:** You're exactly as dreadful as Mother said. Good. Less pressure on me.
- **Trust:** *(Clementine present, `romance_clementine`)* Lady Clementine! You BIT him! We all heard. You're my hero.
- **Arc:** `ch7_the_velvet_hand`: pretends to flirt with Cash so they are both left alone, which gives him the cover to slip upstairs. `ch7_terminus_by_night`: has borrowed (stolen) the Exposition's tethered balloon; drops a flare to show the gang where Ironside are on the rooftops (high honor). Epilogue: a postcard from over the Hollerhorns, no return address.

**52. Barrington "Bunty" Coke-Wetherell** (`chr_bunty`) · Railway Club member, Cash's schoolfellow · voice: laughs a second late and too loud · first: ch7_the_velvet_hand
*Was in the dormitory next to Cornelius for six years and has not had a new thought since.*
- **Greeting:** Harrowgate! Haven't seen you since school! You look AWFUL. ...Ha! HA!
- **High honor:** You're a decent sort, you know. Always were. Gave me your pudding the week I was homesick. Never told anyone. ...HA. Sorry. Feelings.
- **Low honor:** They say you've gone feral, old man! Ha! ...Wait, that wasn't a joke? HA.
- **Cover:** *(early free roam, gang present)* CORNY HARROWGATE! *(Cover -10; Corny turns his head; Cash's Blame option: "He means him.")*
- **Arc:** `ch7_the_velvet_hand`: he is the schoolfriend in the main choice; if robbed on the spot he says "Jolly good!" and hands over his cufflinks unasked. `ch7_roll_call`: in the gallery, he starts the applause a second late and too loud.

**53. Dowager Mrs. Eudora Pellingham** (`chr_eudora`) · the oldest hostess on the Heights · voice: remembers everybody's worst moment and serves it at dinner · first: ch7_the_velvet_hand
*Has a perfect memory for humiliations and none at all for kindnesses, except the very rare one.*
- **Greeting:** Cornelius. You were bitten by the Ashbury girl at your sixth birthday. You cried into the trifle.
- **High honor:** You've grown into a decent man. Bitten anybody lately? No? Good. Trifle?
- **Low honor:** Still crying into trifles, I hear. Just with a gun now.
- **Trust:** *(Clementine present)* Clementine Ashbury. You bit him. I've never been prouder of a child I didn't like.

**54. Mr. Quentin Fairweather-Royle** (`chr_quentin_fairweatherroyle`) · dandy, self-appointed rival · voice: wounded elegance · first: ch7_the_big_city
*Has been trying to out-dress Cornelius since they were seven and has never once succeeded, even now, against a filthy outlaw.*
- **Greeting:** Harrowgate. My cravat is taller than yours. Admit it.
- **High honor:** You complimented my waistcoat. I don't know what to do with kindness from you. It's very upsetting. Go away. Come back.
- **Low honor:** Your cravat is crooked and so is your reputation.
- **Trust:** *(after `ch7_measured`)* Who cut that suit? Sloane? *(near tears)* It isn't fair. You've been living in a ditch for six years and you still won.

**55. Mr. Emeric Szántó** (`chr_emeric`) · jeweller on Plenty Street · voice: appraises everything aloud in dollars · first: ch7_the_big_city
*Values whatever you're wearing in one glance and says the number before he says hello.*
- **Greeting:** Hat, two dollars. Boots, handmade, resoled badly, forty. Signet ring hidden in the left boot, priceless. Good afternoon.
- **High honor:** For the young gentleman, the cufflink repair is free. I knew your grandfather. Better man than your uncle. Don't tell your uncle.
- **Low honor:** That ring is worth more than you. I'll be watching it. And you, to a lesser value.
- **Cover:** *(early free roam, gang present)* That revolver, sir. The crest has been filed off. Badly. Winged locomotive over a capital H, if I'm not mistaken. *(Cover -10)*

**56. Cosimo Brightwater** (`chr_cosimo`) · society portrait painter · voice: dreamy, reverent about faces · first: ch7_the_big_city
*Commissioned to paint the heir's official Convention portrait from a christening picture, "aged up by imagination". Each week his imagination gets closer.*
- **Greeting:** Hold still. No, not you. You remind me of someone. Hold still anyway.
- **High honor:** I've given the heir in my portrait your eyes. They're kind. The christening picture's eyes were mostly asleep.
- **Low honor:** I'm giving the heir a weaker chin. No reason. Artistic revenge.
- **Cover:** *(early free roam, if a gang member sees the portrait in his window)* *(It is unmistakably Cash, in evening dress.)* Disaster, Cover -20, unless Cash buys it ($200) or uses Blame ("Must be a cousin. We've all got the chin.").
- **Arc:** `ch7_the_big_city`: the portrait is in his studio window on the Heights. `ch7_roll_call`: unveiled on the Convention floor just as Cash arrives; it matches perfectly except for the clean face. Mrs. Plunkett compares it to the original and asks for a damp cloth.

**57. Mr. Pemberton Hyde** (`chr_pemberton`) · doorman of the Railway Club · voice: a wall in a frock coat · first: ch7_the_velvet_hand
*Has refused entry to two princes and a senator, and once let in a goat by mistake, which he has never forgiven.*
- **Greeting:** Members only. Mr. Harrowgate, is it? Your membership lapsed in your eighth year, sir. The billiard room fire.
- **High honor:** Sir. Do come in. Your manners have been noticed, upstairs and down.
- **Low honor:** Members only, sir. And outlaws never. And goats, never again.
- **Arc:** `ch7_the_velvet_hand`: the obstacle at the front door; he lets Cash in by name, which is the problem, because everyone inside now knows the heir is in the building.

**58. Madame Iolanthe Dufresne** (`chr_iolanthe`) · perfumer · voice: names everyone's scent before their face · first: open world
*Can name any scent in the room and has an opinion of yours.*
- **Greeting:** Notes of saddle leather, gunpowder, and lavender bathwater. Monsieur leads a double life.
- **High honor:** For you, a new scent. I'm calling it "Restitution". Woodsmoke, honest sweat, and someone else's stew.
- **Low honor:** You smell of trouble. Base note: lies. Top note: horse.
- **Cover:** *(Scrubbed active, gang present)* Ah, monsieur has been to the Courtesy! Pomfrey's talc. I'd know it anywhere. Number Eleven. *(Cover -5)*

**59. Miss Tryphena Lockyer** (`chr_tryphena`) · chief informant to the *Clarion* society page · voice: whispers loudly · first: ch7_the_big_city
*Knows everything that happens on the Heights forty minutes before it happens.*
- **Greeting:** I've heard. *(she hasn't said what)* I've heard EVERYTHING.
- **High honor:** I'm going to tell the *Clarion* you were charming. They won't print it. Nobody wants charming. But I'll know.
- **Low honor:** I'm going to tell the *Clarion* you were seen with a horse in a parlour. It doesn't have to be true. It just has to be Tuesday.
- **Arc:** Feeds Zillah Marchmont (`chr_zillah_marchmont`, Inkwell Lane). Her gossip drives the *Clarion* society headline on each city visit; after `ch7_measured` it is "HEIR'S INSEAM: A SOCIETY MYSTERY".

**60. Mrs. Octavia Rountree** (`chr_octavia_rountree`) · suffragist, organising a march past the Convention · voice: crisp, unflappable, owns several megaphones · first: ch7_the_big_city
*Is organising four thousand women to march past the Palace of Progress on roll-call day "to remind the railroads who rides them".*
- **Greeting:** Sign the petition. Or hold the banner. Or carry the urn. We have an urn.
- **High honor:** You held the banner the right way up. Most men hold it upside down so they can say they didn't read it.
- **Low honor:** Stand aside, sir. There are four thousand of us and one of you, and you're in the road.
- **Trust:** I hear Miss Winifred Harrowgate reads the whole ledger and the Board won't let her speak. *(beat)* We're marching past their window. Loudly.
- **Arc:** `ch7_the_big_city`: petition. `ch7_roll_call`: the march is outside the Palace; in the Cousin and People's Line endings, the cheer from the street is audible on the floor when Winnie is named.

**61. Mr. Erskine Tolliver, Esq.** (`chr_erskine`) · solicitor to the Harrowgate family · voice: hedged, sub-claused · first: ch7_mother
*Has read the H.T. charter twice in thirty years, which he considers diligent until he learns the agency has read it forty-one times.*
- **Greeting:** Mr. Harrowgate, without prejudice, and subject to contract, good afternoon.
- **High honor:** Off the record, sir, which is not a thing I say: your father would have liked you better now. That's not legal advice.
- **Low honor:** Anything you say may be used in a probate dispute. Please say less.
- **Arc:** `ch7_mother`: at the townhouse with papers for Honoria. `ch7_the_courthouse`: in the gallery; if Cash objects on a point of charter law, Erskine faints with professional pride. `ch7_roll_call`: is the one who confirms, to everyone's astonishment, that Article XIV exists.

**62. Lady Adelheid Moncrieff-Tull** (`chr_adelheid`) · breeder of carriage horses on the Heights · voice: talks about horses like dynasties · first: open world
*Keeps a carriage horse registered as "Splendour of Unremarked Merit" and knows every bloodline in the Territory.*
- **Greeting:** What a horse. What a horse. Under that mud, what a horse.
- **High honor:** You've kept her sound and happy on bad roads. That's breeding of a different kind. The kind that counts.
- **Low honor:** That mare deserves better than you. Most mares do.
- **Cover:** *(early free roam, gang present, Biscuit in view)* That's Harrowgate's Imperial Consequence! Out of Harrowgate's Grace, by Sovereign Debt! Who muddied her? *(Cover -10. Hob, delighted: "SOVEREIGN DEBT?")*

### Grand Terminus: The Harrowgate Townhouse (Ample Heights)
The family's city house: forty rooms, one of them still arranged exactly as Cornelius left it at
twenty-four. `ch7_mother` takes place here; the staff are recurring.

**63. Mrs. Agneta Breck** (`chr_agneta`) · housekeeper of the townhouse · voice: iron and starch, softens only in private · first: ch7_mother
*Has dusted Master Cornelius's room every Thursday for six years and changed nothing, including the half-eaten biscuit.*
- **Greeting:** Master Cornelius. Wipe your boots. Both of them. The other one.
- **High honor:** Your room is ready. It has been ready for six years. *(beat)* I kept the biscuit. I don't know why.
- **Low honor:** You'll use the tradesman's entrance, sir. You've earned it.
- **Arc:** `ch7_mother`: lets him in. Epilogue: in every ending she finally throws away the biscuit. It's played completely straight.

**64. Mrs. Margery Tolley** (`chr_margery`) · cook at the townhouse · voice: feeds while scolding, rhymes with Dee without knowing it · first: ch7_mother
*Made his nursery puddings and has sent one to "Any Post Office, the Territory" every month since he ran.*
- **Greeting:** You're thin. Sit. There's treacle sponge.
- **High honor:** You ate it with the right spoon and you thanked me by name. You never did either at nine.
- **Low honor:** There's no pudding for boys who rob trains. *(slides it across anyway)* Eat it fast before I change my mind.
- **Trust:** *(Dee present, after `ch6_the_vote`)* *(Dee and Margery look at each other across the kitchen. Long silence.)* MARGERY: You fed him? DEE: Six years. MARGERY: What? DEE: Stew. MARGERY: *(sits down heavily)* Good.

**65. Jonas Pettifer** (`chr_jonas`) · second footman, 19 · voice: thrilled, whispering, reads dime novels under the stairs · first: ch7_mother
*Has every instalment of* Cash Calloway, Terror of the Rails *and has not made the connection.*
- **Greeting:** Sir! Welcome home, sir! Have you read the new Calloway? He wrestles a bear on a moving train!
- **High honor:** Sir, you're just like him. Like Cash Calloway. Same jaw. Ha! Sorry, sir.
- **Low honor:** Sir, there's a man in the paper who looks like you, and he's wanted for fourteen counts. I mention it as a curiosity.
- **Arc:** `ch7_mother`: finally makes the connection as Cash leaves, and drops a tray. `ch7_terminus_by_night`: follows the fight across the rooftops in his livery, shouting encouragement. Epilogue: has applied to the Grim Particulars in writing. Virgil's replacement files it.

**66. Hezekiah Mould** (`chr_hezekiah_mould`) · groom of the townhouse stables · voice: horses first, people a distant second · first: ch7_mother
*Has groomed Mrs. Harrowgate's horses for thirty years and knows exactly where she learned to ride like that.*
- **Greeting:** Mind the grey. She's Mrs. Harrowgate's. She only lets the mistress stand on her back.
- **High honor:** Your mare's been well kept, Master Cornelius. Bad roads, good hands. Your mother'll notice. She notices hooves before faces.
- **Low honor:** I'll stable your horse. She's done nothing wrong.
- **Arc:** `ch7_mother`: saddles both horses for the park ride; tells Cash, while tightening a girth, "Your mother did a handstand on a cantering horse at the Westbridge fair in '59. Keep up."

**67. Miss Aurélie Gascoigne** (`chr_aurelie`) · Mrs. Harrowgate's lady's maid · voice: soft, exact, conspiratorial · first: ch7_mother
*Has addressed three hundred and twelve envelopes to "Master Cornelius, c/o Any Post Office, The Territory".*
- **Greeting:** Master Cornelius. Three hundred and twelve letters, sir. I addressed every one. Did you get any?
- **High honor:** You read them? You kept them? *(she has to sit down)* She'll want to know. I won't tell her. She'd be unbearable.
- **Low honor:** She writes every Sunday. You could have written once. You've got hands. I've seen them; they're holding a gun.
- **Trust:** *(any gang member present)* Which one of you is Lettie? He wrote about you. Not to her. He wrote it and didn't send it. It's in the desk.

### Grand Terminus: Inkwell Lane (the newspapers)
The *Terminus Clarion* (H.T.-owned, smug) has a marble front and a basement full of presses. Across the
lane, *The Penny Complaint* prints anything anybody is cross about. The H.T. Telegraph Company's wire room
is on the corner, so every story in the Territory passes through this street before it's true.

**68. Miss Zillah Marchmont** (`chr_zillah_marchmont`) · *Clarion* reporter on the missing-heir beat · voice: rapid, breathless, invents subheadings mid-sentence · first: ch7_the_big_city
*Author of "IS THE HEIR DEAD, MAD, OR MERELY INDISPOSED? A CLARION INVESTIGATION", now in its fourteenth part.*
- **Greeting:** Zillah Marchmont, *Clarion*. Have you seen this man? *(the sketch)* He may be dead, mad, or indisposed. I'm leaning indisposed.
- **High honor:** You've got an honest face. I can't use it. Honest faces don't sell. Here's my card anyway.
- **Low honor:** "Notorious outlaw refuses comment." That's a headline. Thank you. You were very helpful by being horrible.
- **Cover:** *(early free roam, gang present)* Hold still. *(compares him to the sketch)* No. No, the heir's much cleaner. *(Decoy, Cover +2.)*
- **Arc:** Each city visit she has a new part (15: "HEIR SEEN BEING MEASURED, SAYS TAILOR, WHO REFUSES TO DISCUSS INSEAM"; 16: "HEIR IN THE BAYOU? A CLARION SPECULATION"). `ch7_roll_call`: she gets the scoop of her life and the *Clarion* won't print it because it's critical of the Acting Chairman; she takes it across the lane to *The Penny Complaint*.

**69. Mr. Royston Pickering-Drake** (`chr_royston`) · editor-in-chief of the *Terminus Clarion* · voice: sleek, prints what he's told, calls it judgement · first: ch7_the_big_city
*Has run every headline past the Acting Chairman's office since 1888 and considers this "editorial independence, with a chaperone".*
- **Greeting:** The *Clarion* is the Territory's paper of record. We record what's appropriate.
- **High honor:** Off the record, you're a good story. On the record, you're a regrettable incident.
- **Low honor:** I'll run your face on the front page tomorrow. "RATIONAL, EFFICIENT, REGRETTABLE." It's what we run under everything.
- **Arc:** `ch7_roll_call`: if Thaddeus is arrested, the next morning's *Clarion* runs a front page praising "the Acting Chairman's dignified exit, which was efficient". Epilogue: works for *The Penny Complaint*, complaining.

**70. Fenwick Tarr** (`chr_fenwick`) · *Clarion* typesetter · voice: reads everything backwards, fluently, and quietly fixes the truth · first: open world
*Has been slipping small corrections into the* Clarion *for twenty years, one letter at a time.*
- **Greeting:** *(reading a plate)* "Gnisserp." Pressing. Everything here is pressing.
- **High honor:** Tomorrow's paper says the heir's "mad". I'm changing a letter. He'll be "made". Nobody reads that close.
- **Low honor:** I've set your name in the wanted column in the big type. Sixty point. You earned it.
- **Trust:** Saw your Captain's "Step Twelve" chalked on a wall. I set it in type and ran it in the stop-press box. Nobody knew what it meant. Everybody bought it.

**71. Mrs. Maude Ostrander** (`chr_maude_ostrander`) · editor of *The Penny Complaint* · voice: gleeful, outraged, every sentence an exclamation · first: ch7_the_big_city
*Prints every complaint anyone brings her, and has printed eleven about herself.*
- **Greeting:** Got a complaint? Penny a line. Two pennies if it's about the railroad. We print those bigger.
- **High honor:** Somebody's written in to complain that an outlaw mended her fence and robbed the bank. I'm running it on the front page under "GOOD NEWS (COMPLAINT)".
- **Low honor:** I've had fourteen complaints about you this week. Fifteen with this one. *(writing)* "He's in my office."
- **Arc:** `ch7_roll_call`: runs Zillah's scoop. The *Penny Complaint* outsells the *Clarion* for the first time in history (see joke_news 20).

**72. Caspar Whitlock** (`chr_caspar`) · *Clarion* staff sketch artist · voice: apologetic, artistic, sees too much · first: ch7_the_big_city
*Draws the weekly "Artist's Impression of the Heir, As He May Now Appear". Each week it looks more like the man on the Grim Particulars poster, and he doesn't know why.*
- **Greeting:** Excuse me. Would you turn your head? Left. Little more. ...Thank you. No reason.
- **High honor:** I drew you into the background of the Exposition plate. Helping a lady with a pram. Very small. I hope you don't mind being in the news for something nice.
- **Low honor:** I'm drawing you into the "Rogues of the Delta" plate. Squinting. Badly shaved. Accurate, I'm afraid.
- **Cover:** *(gang present, if the current week's Clarion is in camp or in a gang member's hand)* The sketch is Cash with a parting. Cover -5 each week the player hasn't bought up the stack at the corner ($1).
- **Arc:** One new sketch per city visit (a collectible series). After `ch7_measured`, the sketch is perfect. He resigns in disgust at his own accuracy.

**73. Mr. Hannibal Crisp** (`chr_hannibal`) · *Clarion* war correspondent, without a war · voice: dispatches from the front, spoken aloud · first: open world
*Was hired to cover a war that was then cancelled, and now covers the Convention as a campaign.*
- **Greeting:** Crisp, *Clarion*, reporting from the front. The front is the Exposition buffet. Casualties are heavy.
- **High honor:** You've seen action, I can tell. The real kind. I'll describe you as "a veteran of something". It's the highest praise I have.
- **Low honor:** DISPATCH: the enemy is among us. He is rude, and wears a hat.
- **Arc:** `ch7_terminus_by_night` and `ch7_union_terminal`: files breathless dispatches from under tables. `ch7_roll_call`: finally has a war, lasting eleven minutes, and writes eleven thousand words about it.

**74. Mrs. Verity Plashet** (`chr_verity_plashet`) · writes every letter on the *Clarion* letters page, under forty names · voice: twelve different voices, one opinion each · first: open world
*Has been "A Concerned Reader", "Disgusted of Ample Heights" and "A Lover of Railways" for nine years.*
- **Greeting:** I'm a reader. *(beat)* I'm most of the readers.
- **High honor:** I'm writing in about you. As "A Grateful Widow". Then as "A Second Grateful Widow". Then as the editor, replying that he's moved.
- **Low honor:** "Sir, I write to complain about the outlaw who was rude to me on the tram." Signed: everyone.

**75. Alonzo "Deadline" Figgis** (`chr_deadline`) · copy boy, 15, aspiring reporter · voice: always running, talks in leads · first: ch7_the_big_city
*Runs proofs between the* Clarion *and the wire room and is writing a story nobody asked for.*
- **Greeting:** Can't stop! Deadline! "LOCAL BOY STOPS." Hello!
- **High honor:** I'm writing a story about you. "Outlaw Is Nice to Copy Boy; Copy Boy Considers Life of Crime."
- **Low honor:** I'm writing a story about you. They won't print it. It's got too many adjectives and all of them are you.
- **Arc:** `ch7_terminus_by_night`: runs alongside the tram taking notes. Epilogue: has a byline at *The Penny Complaint*: "BY DEADLINE".

**76. Madame Urania Pugh** (`chr_urania`) · horoscope writer for *The Penny Complaint* · voice: mystic, specific, often right by accident · first: open world
*Writes the horoscope column and has predicted the heir's appearance every week for six years.*
- **Greeting:** You're a Capricorn. Don't tell me. *(peers)* You're a Capricorn with a secret and a horse.
- **High honor:** Your stars say you'll be honest with someone who loves you this week. *(beat)* I mean it this time. The stars insisted.
- **Low honor:** Your stars say you'll be arrested on a Tuesday. It's Tuesday. I'm just saying what the stars say.
- **Cover:** *(early free roam, gang present)* Born at Harrowgate Hall, under the Archer, in a snowstorm... *(stops)* ...No, I'm thinking of the heir. Sorry, I get the readings muddled. *(Cover -2)*

**77. Miss Beulah Strand** (`chr_beulah`) · chief operator, H.T. Telegraph Company wire room · voice: taps her fingers while she talks; hears everything twice · first: ch7_the_big_city
*Every wire in the Territory passes under her fingers. She forgets nothing and repeats nothing, except to people she likes.*
- **Greeting:** Wire? Ten cents a word. Stop is free. Most people overuse stop.
- **High honor:** Between us, a wire came in from Last Resort in the spring. Signed V.S. "PLAN SOLD STOP SEND PAYMENT STOP SISTER SENDS LOVE STOP." He hasn't got a sister.
- **Low honor:** I'll send your wire. I'll also send it to the Marshal. Ten cents a word, that one's free.
- **Trust:** *(after `ch5_dynamite_run`, gang present)* That's the treasurer's wire, from the day he went to "telegraph his sister". Copy kept on file, by law. *(Hands it to the Captain. Trust +2: Cash didn't have to bring them here.)*
- **Arc:** `ch7_the_big_city`: optional; produces Virgil's telegram (evidence that can be added to the Ledger for `ch7_the_courthouse`). `ch7_roll_call`: the wire room relays the roll call across the Territory live, word by word; she taps out "PRESENT" herself.

### Grand Terminus: The Law (Fourth Precinct and the Territory Courthouse)
The Grand Terminus Metropolitan Police, Fourth Precinct ("the Quiet Fourth"), handles the docks, the Row
and the Boulevard. The Territory Courthouse on Cathedral Square is where `ch7_the_courthouse` happens.
City police arrest outlaws. They have opinions about agencies.

**78. Captain Bartram Kell** (`chr_bartram`) · captain of the Fourth Precinct · voice: exhausted, procedural, tired of everyone's private police · first: ch7_the_big_city
*Runs a precinct of forty men in a city currently occupied by Plunkett, Ironside, the Marshal Service and a brass band.*
- **Greeting:** I've got Plunkett on my roofs, Ironside on my corners, a Marshal in my good chair and a string quartet in my cells. What do you want?
- **High honor:** Off the record, the outlaw Calloway's been more use to this city than half my sergeants. On the record, I'll hang him.
- **Low honor:** You're under arrest. Don't argue. I'm too tired for arguing. Just come along.
- **Trust:** *(after `ch7_terminus_by_night`)* You kept the fight off the Row and out of the market. My men noticed. I noticed. I'm still going to arrest you. Slower.
- **Arc:** `ch7_terminus_by_night`: high honor, the Fourth "arrives late, through no fault of its own" and blocks Ironside reinforcements on the Boulevard. `ch7_roll_call`: present with Bligh at the arrest if `ledger_delivered`, carrying the second pair of handcuffs, which he has polished.

**79. Sergeant Minerva Spratt** (`chr_minerva`) · front desk sergeant, Fourth Precinct · voice: flat, writes down everything including you · first: ch7_the_big_city
*Logs every complaint in the precinct day-book, including eleven against the Plunkett agency for playing a string quartet without a permit.*
- **Greeting:** Name, complaint, and whether it involves the agency. It usually involves the agency.
- **High honor:** I'll log your report as "helpful citizen". It's a very short column. You're the only one in it this year.
- **Low honor:** Name? I know your name. It's on the wall. Four times. One of them's upside down. That's Officer Small's work.
- **Trust:** Your Captain came in to report a missing gang member. I said, which one? She said, "Virgil. Report him missing. On purpose."

**80. Officer Padraig Rourke** (`chr_padraig`) · beat officer, the Basin and the Row · voice: easy, decent, knows every name on his beat · first: open world
*Has walked the same beat for sixteen years and solves most crimes by asking someone's mother.*
- **Greeting:** Evening. You're new on my beat. I'll know your mother's name by Thursday.
- **High honor:** You helped the Keogh boy with the coal and the Faria cat out of the drain. I'll not be seeing you tonight. Strange, my eyes.
- **Low honor:** I'll be seeing you everywhere. Every corner. That's what a beat is.

**81. Officer Ansgar Holm** (`chr_ansgar`) · mounted officer on a horse named Dumpling · voice: earnest, defers to the horse · first: open world
*Is entirely led by Dumpling, a heavy grey who has strong views on traffic.*
- **Greeting:** Dumpling says good evening. I say good evening also, but she said it first.
- **High honor:** Dumpling likes your mare. Dumpling doesn't like anything. I'm going to let you go, out of respect for Dumpling.
- **Low honor:** Halt. Dumpling, halt. ...Dumpling. Dumpling, we're halting him, not you.
- **Cover:** *(early free roam, gang present, Biscuit clean)* That mare's dressage-schooled. Look at her square up. Dumpling can't do that and she went to the police academy. *(Cover -2)*

**82. Detective Lucretia Voss** (`chr_lucretia`) · Metropolitan Police detective · voice: cold, precise, deeply irritated by Plunkett's manners · first: ch7_the_big_city
*Hunting the outlaw Cash Calloway, and refusing, on principle and evidence, to believe he is the same man the agency is hunting.*
- **Greeting:** Detective Voss. I'm looking for an outlaw. Not an heir. The agency can have the heir. The heir doesn't exist.
- **High honor:** You're not who I'm after. My man's a brute. You're... *(squints)* ...a well-brought-up brute. Different file.
- **Low honor:** Every crime in this city this week has your hat at the scene. I'm going to arrest the hat, and then I'm going to arrest what's under it.
- **Trust:** *(after the reveal is public)* So he IS the heir. *(long pause)* I still have a file on the outlaw. Somebody's going to answer for it. It'd be tidiest if it was the same man.
- **Arc:** `ch7_the_big_city`: interviews the gang at the Basin without recognising Cash, because she's looking for someone worse. `ch7_the_courthouse`: in the gallery; if Cash objects on charter law, she realises, and is furious that the agency was right. Epilogue: she is the only person in the Territory who still calls him "Calloway" in every ending.

**83. Officer Fenton Small** (`chr_fenton_small`) · probationary constable · voice: reads procedure aloud from a card · first: open world
*Is three weeks out of the academy and has not yet arrested anyone, but has the speech memorised.*
- **Greeting:** You are being... *(card)* ...observed by an officer of the Metropolitan... *(turns card over)* ...Police. Good evening.
- **High honor:** I'm meant to stop you. I'm going to write that I tried. I'm going to write that you were polite. That's true, at least.
- **Low honor:** STOP. In the name of the... *(drops card)* ...hang on. Hang on.

**84. Officer Halina Sobczak** (`chr_halina`) · harbour police, rows a patrol skiff · voice: terse, sees everything from the water · first: open world
*Rows twelve miles of canal a night and has opinions about everyone's mooring.*
- **Greeting:** That flatboat's moored badly. Is it yours? It's moored badly.
- **High honor:** You re-tied the widow's skiff in the rain. Proper knot. I'll be looking the other way at the Basin tonight.
- **Low honor:** I've got your flatboat's number. I've got your number. I've got everybody's number. That's harbour police.
- **Arc:** `ch7_terminus_by_night`: high honor, she rows across the Ironside launch's bow at the right moment.

**85. Mr. Ptolemy Grubb** (`chr_ptolemy_grubb`) · clerk of the Territory Courthouse · voice: stamps punctuate his sentences · first: ch7_the_courthouse
*Stamps every document that passes his desk, including, once, his own hand.*
- **Greeting:** *(stamp)* Received. *(stamp)* Noted. *(stamp)* Good morning.
- **High honor:** You filled in the form in the right order. *(no stamp; just stares)* Nobody does that. Who taught you that?
- **Low honor:** *(stamp)* Rejected. *(stamp)* Rejected. *(stamp)* That was a fly. Also rejected.
- **Arc:** `ch7_the_courthouse`: his desk guards the records hall; stealth route passes him. If Cash is seen, Ptolemy stamps the alarm bell.

**86. Bailiff Magnus Thorvaldsen** (`chr_magnus`) · bailiff of Courtroom One · voice: enormous, soft, says "please" before every tackle · first: ch7_the_courthouse
*Has removed four hundred people from Judge Stroud's courtroom and apologised to each one.*
- **Greeting:** All rise, please. You don't have to. But please.
- **High honor:** I won't remove you. I don't think the court wants you removed. I think the court wants lunch.
- **Low honor:** Sir, I'm going to pick you up now, please. Please hold still. Please.
- **Arc:** `ch7_the_courthouse`: during the courtroom shootout he carries Judge Stroud out under one arm, still apologising, while Stroud shouts "ORDER".

**87. Miss Verbena Lisk** (`chr_verbena`) · court stenographer · voice: never looks up; repeats the last thing said in a monotone · first: ch7_the_courthouse
*Takes down everything said in Courtroom One, verbatim, including gunfire.*
- **Greeting:** "Good morning." *(writing)* Good morning.
- **High honor:** "The defendant was polite to the stenographer." I'm putting it in. Nobody can stop me. It's the record.
- **Low honor:** "The defendant was rude." Underlined. In the permanent record of the Territory.
- **Arc:** `ch7_the_courthouse`: during the shootout she keeps transcribing: "[GUNFIRE.] [MORE GUNFIRE.] JUDGE STROUD: Order! Order! I'll have order or I'll have lunch." Her transcript is a collectible.

**88. Mr. Tertius Bloom** (`chr_tertius_bloom`) · court-appointed counsel for "Cash Calloway, in absentia" · voice: eager, unprepared, delighted to have a client · first: ch7_the_courthouse
*Was assigned to defend the outlaw at the rushed trial and has never met his client, whom he describes as "innocent in spirit".*
- **Greeting:** Tertius Bloom, for the defence. Are you my client? Nobody will tell me what my client looks like.
- **High honor:** You're him? You're HIM? Oh, this is wonderful. I've been saying you were innocent in spirit. Are you? Don't tell me. It's better if I don't know.
- **Low honor:** If you're my client, please don't do any more crimes until the trial's over. It makes the paperwork so long.
- **Arc:** `ch7_the_courthouse`: if Cash breaks in and the player chooses to object on a point of charter law, Tertius stands beside him and says "What he said" for the record, and is so proud he has it framed.

### Grand Terminus: The Gaslight Parade (theatres and variety)
A mile of theatres, music halls and limelight between the Boulevard and the river. This season's hit at
the Regent Playhouse is *The Missing Heir; or, Forty Millions Unclaimed*, a melodrama in five acts and
two bears.

**89. Mr. Florizel Ashgrove** (`chr_florizel`) · matinee idol, plays the Heir in *The Missing Heir* · voice: projects to the back row, even one to one · first: ch7_the_big_city
*Studies "the brooding walk of the frontier gentleman" by following strangers down the street.*
- **Greeting:** Don't mind me. I'm researching. Walk on. No, walk the way you walked before you saw me.
- **High honor:** I've changed my third act. The heir comes home not because he's forced, but because he chooses. The critic hates it. It's the best thing I've ever done.
- **Low honor:** I'm playing the heir as a scoundrel tonight. A sneering, muddy scoundrel. I'm using you. Thank you.
- **Cover:** *(early free roam, gang present)* He does the walk! Look at him! Shoulders back, chin first, like he's entering a ballroom he owns! That's my walk! Where did you get MY WALK? *(Cover -5)*
- **Arc:** `ch7_the_big_city`: on the playbill. `ch7_terminus_by_night`: chased across the Parade rooftops by Ironside, who mistake him for Cash (an alternate decoy beat to Barty's, played for one line: "I'm an ACTOR!"). Epilogue: the play has a new ending and a horse in a top hat.

**90. Madame Zdenka Horváth** (`chr_zdenka`) · prima donna of the Imperial Opera House (until it shut) · voice: sings when she's angry, which is often · first: ch7_the_velvet_hand
*Was the Imperial's star before it closed, and now lives in her dressing room while the Velvet Hand use the stage as an office.*
- **Greeting:** This theatre is closed. *(beat)* I am not closed. I am resting between triumphs.
- **High honor:** You stood when I entered. Nobody stands any more. Come, I'll sing you something. Not the long one.
- **Low honor:** *(one enormous sustained note directly at him)*
- **Arc:** `ch7_the_velvet_hand`: Séverine's landlady, technically. Her rehearsal covers the sound of the burglary prep. `ch7_roll_call`: she has been engaged to sing the anthem at the Convention; she keeps singing through the gunfight on the turntable.

**91. Mr. Emlyn Rhys-Bevan** (`chr_emlyn`) · stage manager of the Regent Playhouse · voice: calls cues for everything, including life · first: open world
*Has stage-managed so long he narrates reality in cues.*
- **Greeting:** And... enter stranger, stage left. Hold. Hold. Good evening. Cue the hat.
- **High honor:** You hit your mark, you said your line, you exited on cue. You'd be wasted as an actor. Come and work the fly loft.
- **Low honor:** And... exit outlaw. Now. That's the cue. That's the cue for you to exit.

**92. Miss Jessamine Holt** (`chr_jessamine`) · understudy for every role at the Regent · voice: ready, eager, slightly sinister · first: open world
*Knows every part in the play and is waiting for anyone, any one at all, to fall down some stairs.*
- **Greeting:** Are you in the company? Are you feeling well? You look peaky. You look like you might need to lie down for a few weeks.
- **High honor:** You could play the heir, you know. I'd understudy you. I'd understudy you so hard.
- **Low honor:** Careful on those stairs. They're very steep. I'm just saying they're steep.

**93. Mr. Sylvester Quayle** (`chr_sylvester_quayle`) · theatre critic of the *Clarion* · voice: reviews everything, including the conversation · first: ch7_the_big_city
*Has given only one good review in twenty years, to a horse.*
- **Greeting:** Your entrance was weak. Your hat was overplayed. Two stars.
- **High honor:** You have... presence. Sincerity. A naturalness the stage has forgotten. *(appalled at himself)* Three stars.
- **Low honor:** One star. And that's for the horse.
- **Arc:** `ch7_roll_call`: reviews the Convention ("The finale, with locomotive, was overlong but undeniable. Four stars. The horse in the secret ending: five.")

**94. Mrs. Antonia Grieve** (`chr_antonia`) · costume mistress at the Regent · voice: pins in mouth, speaks around them · first: ch7_the_big_city
*Can tell a real evening suit from a stage one at forty paces, and a real gentleman from an actor at fifty.*
- **Greeting:** Hmmf. *(removes pins)* Stand still. You're not one of mine.
- **High honor:** That's a Sloane coat under the dust. Kept it well, considering. I'll press it for nothing. For the coat.
- **Low honor:** That's a Sloane coat on a scoundrel. It's the coat I feel sorry for.
- **Cover:** *(Plunketted evening dress equipped, gang present)* That suit's real. That's not a costume. That's six hundred dollars of Sloane & Sons. Where's the play? *(Cover -5; Blame: "Robbed an actor.")*

**95. Mr. Saul Feather** (`chr_saul_feather`) · proprietor of Feather's Palace of Varieties · voice: barker's patter, warm heart · first: open world
*Runs the cheapest, loudest, kindest music hall on the Parade.*
- **Greeting:** Step in, step in! Two acts for a nickel, three if you laugh, four if you cry!
- **High honor:** On the house, friend. I hear you put a widow's rent in her letterbox. In my business we call that a good second act.
- **Low honor:** For you, the stalls. Behind the pillar. The pillar's the best act tonight.
- **Trust:** *(Amos and Absalom present)* You two! Fiddle and harmonica! Five minutes on my stage, one song, a dollar each! ...Do they always argue like this? It's wonderful. Ten minutes.

**96. Miss Thyra Olsen** (`chr_thyra`) · strongwoman at Feather's Palace · voice: gentle, deliberate, lifts things while talking · first: open world
*Lifts a horse twice nightly and is the gentlest person on the Parade.*
- **Greeting:** Hello. *(lifts a barrel to make room)* Sit. Please.
- **High honor:** I like your mare. May I lift her? Only a little. Only to say hello.
- **Low honor:** I'm going to move you now. *(she moves him)* There.
- **Trust:** *(Hob present)* *(Hob and Thyra lift the same anvil at once, then look at each other. Hob, softly: "Friend.")*

**97. The Inexplicable Zoltan (Osgood Pim)** (`chr_osgood_zoltan`) · stage magician at Feather's · voice: mysterious until he drops something · first: open world
*His great illusion is The Vanishing Heir: he makes a man in evening dress disappear from a locked box twice nightly.*
- **Greeting:** Pick a card. Any card. Not that one. That's my lunch.
- **High honor:** I'll show you how the Vanishing Heir works. *(whisper)* There's a door at the back. There's always a door at the back. You'd know.
- **Low honor:** For my next trick, I make the outlaw disappear. Officer? Officer!
- **Cover:** *(early free roam, gang present)* *(the volunteer he picks is Cash, and the evening suit fits perfectly)* Ladies and gentlemen, a PERFECT fit! As if made for him! *(Cover -5)*

**98. Miss Lisette Marrow** (`chr_lisette`) · ballad singer at Feather's · voice: sings sad, speaks cheerful · first: open world
*Sings "The Heir Who Never Came Home" every night and has the whole hall in tears by verse four.*
- **Greeting:** Hello, love! Staying for the sad one? Everybody stays for the sad one.
- **High honor:** I wrote you a verse. You're the stranger in verse six who gives the heir his horse back. It's the only happy verse. People hate it.
- **Low honor:** I've written you into verse nine. You get eaten by a bear. The crowd cheers.
- **Trust:** *(Amos and Absalom present)* Your song's better than mine. "The Ballad of Cash Calloway." *(beat)* The rhyme on "Harrowgate" is a crime, though.

### Grand Terminus: Saloons and Taverns
From the Moderate Thirst by the Basin (the gang's city local) to the Gilded Lily on Ample Heights and the
Spike & Maul, where the track gangs drink.

**99. Mrs. Siobhan Darragh** (`chr_siobhan`) · owner of the Moderate Thirst, the gang's city local near the Basin · voice: fast, motherly, armed · first: ch7_the_big_city
*Pours honest whiskey for honest money, keeps a shotgun called the Vicar under the bar.*
- **Greeting:** What'll it be? Whiskey or the other whiskey? The other one's cheaper and tells the truth sooner.
- **High honor:** Your money's no good tonight. You took the Mulvaney lad's bullet on the Boulevard, I hear. Sit. The good stool.
- **Low honor:** Your money's good. You're not. The Vicar's under the bar and he's in a sermonising mood.
- **Trust:** *(gang present, after the reveal)* So he's the richest man in the room. *(to the Captain)* He still pays for his own whiskey? ...Good. Keep him.
- **Arc:** `ch7_the_big_city`: the gang's base of operations in the city between missions. `ch7_terminus_by_night` opening: the gang's rendezvous. Epilogue: a framed telegram over the bar: "PRESENT. — C." in Chairman/Cousin/People's Line; "ABSENT. HAVING A LOVELY TIME. — C." in Walk-Out.

**100. Ulric Fane** (`chr_ulric`) · faro dealer at the Gilded Lily, Ample Heights' gambling saloon · voice: velvet, slow, dangerous · first: ch7_the_velvet_hand
*Deals honest cards to the poor and cheats the rich, and keeps a ledger to make sure it balances.*
- **Greeting:** Sit, sir. The bank is open. The bank is always open. The bank is me.
- **High honor:** I've been cheating you all night and you keep tipping. I've never felt so guilty. Here. Your money back, with interest.
- **Low honor:** I'm going to deal you honest cards. It's the cruellest thing I can do to a man like you.
- **Cover:** *(early free roam, gang present)* You're the first rich man I've ever met who can't count chips. Old money, then. New money counts. *(Cover -5)*

**101. Brutus "Gently" Okoro** (`chr_gently`) · bouncer at the Gilded Lily · voice: soft, polite, unstoppable · first: ch7_the_velvet_hand
*Removes troublemakers so gently they thank him on the pavement.*
- **Greeting:** Evening, sir. Leave your guns with me. I'll keep them warm.
- **High honor:** You're welcome any time, sir. You've a gentle way about you. Like me. People don't expect it.
- **Low honor:** I'm going to escort you outside now, sir. Gently. That's my name. It's also a promise.

**102. Mrs. Kathleen "Kit" Mulvaney** (`chr_kit`) · keeper of the Spike & Maul, a railway workers' tavern · voice: union hall speeches over a beer tap · first: open world
*Her tavern is where the track gangs drink, argue, sing, and remember the ones who didn't come back.*
- **Greeting:** You laid track? No? You've the hands of a man who's never laid anything. Sit anyway.
- **High honor:** The lads say you returned a paymaster's wages in Big Lonesome. That's a story we tell in here. Sit with the lads.
- **Low honor:** This is a working man's house. You've the look of a man who owns the work.
- **Trust:** *(Deacon present)* Ezekiel Moss! Twenty years on the Big Lonesome gang and he walks into my bar with the HEIR? *(pause)* ...Sit down, both of you. I need to hear this.

**103. Miss Charity Waddell** (`chr_charity`) · temperance crusader, stationed outside every saloon in turn · voice: hymn-singing, relentless, cheerfully doomed · first: open world
*Has stood outside the Moderate Thirst for nine years and converted two people, both of them by accident.*
- **Greeting:** Lips that touch liquor shall not touch... *(looks at him)* ...anything, really. Pamphlet?
- **High honor:** You took a pamphlet and READ it. Nobody reads it. Are you all right? Do you need a sandwich? I have sandwiches.
- **Low honor:** I'll pray for you. Loudly. Right here.
- **Trust:** *(after `ch6_crawdad_landing`)* You worked a crawfish boat for forty cents and didn't drink it? I heard. I'm putting you in a pamphlet.

**104. Monsieur Hippolyte Rance** (`chr_hippolyte`) · wine merchant to the Heights · voice: rapturous, tastes the air · first: open world
*Supplies the Railway Club's cellar and tests customers with a blind glass.*
- **Greeting:** A glass, monsieur? Tell me the year and I'll tell you your fortune.
- **High honor:** For you, the '71. Not for the money. For the conversation.
- **Low honor:** For you, the house red. It's from Tuesday.
- **Cover:** *(early free roam, gang present)* `[HABIT CHECK: names the vintage ("Sixty-eight. Northern slope. Bit of rain at harvest.") / "Tastes like wine." | -5]` Hippolyte: "MON DIEU. He's right. He's right to the slope!"

**105. Nathaniel "Kiss" Varley** (`chr_kiss`) · billiards hustler at the Moderate Thirst · voice: lazy, charming, never misses · first: open world
*Named for the softest touch on a cue ball in the Delta.*
- **Greeting:** Rack 'em? Penny a ball. You look like a man who plays for higher.
- **High honor:** You let the boy win and pretended you didn't. Smooth. I'll play you straight. For once.
- **Low honor:** Dollar a ball. You're going to lose and I'm going to enjoy it.
- **Cover:** *(early free roam, gang present, if Cash plays)* You hold the cue like a gentleman at a country house. Billiard-room manners. *(Cover -2)*

**106. Mrs. Tirzah Crouch** (`chr_tirzah`) · cloakroom attendant at the Railway Club for fifty-one years · voice: ancient, unhurried, misses nothing · first: ch7_the_velvet_hand
*Still holds a coat checked in 1862 by Cornelius Harrowgate III, who never came back for it.*
- **Greeting:** Ticket? No ticket? I'll remember you. I remember everybody.
- **High honor:** Your father's coat, sir. Number forty-one. Checked in '62. He never collected it. *(holds it out)* I think it's yours now.
- **Low honor:** No ticket, no coat. No manners, no ticket.
- **Arc:** `ch7_the_velvet_hand`: the coat in the cloakroom (an optional heirloom pickup; a straight beat). Epilogue: retired, in every ending, at last.

**107. Cleophas Dunbar** (`chr_cleophas`) · pianist at the Moderate Thirst · voice: plays more than he talks; talks in tempo markings · first: open world
*Knows nine hundred tunes and has been playing one waltz all week because a gentleman once tipped him for it.*
- **Greeting:** *(still playing)* Evening. Requests are a nickel. Silence is a dime.
- **High honor:** I'll play you anything you like. Something sad? You look like you'd rather something sad and true.
- **Low honor:** This one's called "Leave Town". It's short. Like your welcome.
- **Cover:** *(early free roam, gang present)* *(he plays the Harrowgate Quadrille)* `[HABIT CHECK: hums along / doesn't | -2]` Cleophas: "You know this one? Nobody knows this one. It's from a christening."

### Grand Terminus: Union Terminal
The great iron-and-glass station at the head of the Grand Boulevard: twelve platforms, a concourse clock
the size of a barn, the winged-locomotive crest over every door. `ch7_union_terminal` is fought here.

**108. Mr. Evander Clewes** (`chr_evander`) · station announcer, Union Terminal · voice: calm as a millpond through a speaking tube, whatever is happening · first: ch7_the_big_city
*Has announced eleven thousand departures without once raising his voice, and does not intend to start for a gunfight.*
- **Greeting:** *(over the tube)* The 2:10 to Adequate is now boarding at platform four. The 2:10 is adequate.
- **High honor:** *(over the tube)* Will the gentleman who helped the lady with the birdcage on platform six please accept the thanks of the H.T. and the canary.
- **Low honor:** *(over the tube)* Passengers are advised that a known outlaw is in the concourse. Please keep your valuables close and your opinions to yourselves.
- **Arc:** `ch7_union_terminal`: delivers, calmly, over the gunfire: "The 4:15 to Humble Pie is delayed due to an heir on the line." Further lines for the fight: "Passengers on platform nine are reminded not to stand behind the locomotive, the gentleman with the dynamite, or both." Epilogue: announces "Present" on the Terminal wire when the roll-call telegram comes in.

**109. Stationmaster Cuthred Ames** (`chr_cuthred`) · stationmaster of Union Terminal · voice: pocket watch in hand, speaks in minutes · first: ch7_union_terminal
*Has kept the Terminal running on time through floods, a fire and two Conventions, and regards the third as a personal test.*
- **Greeting:** You have four minutes to state your business. Three minutes fifty.
- **High honor:** You held the 6:05 for a woman running with a baby. I should report you. I'm going to report you for commendation.
- **Low honor:** Ironside asked for the platform plan. I gave it to them. You I'm giving the platform. Leave.
- **Trust:** *(Nell present)* Your driver timed my concourse crossing at forty-one seconds. *(checks watch, appalled)* It's thirty-nine. I'm going to have to tell her.

**110. Mr. Balthazar Gubbins** (`chr_balthazar`) · keeper of the concourse clock · voice: lives inside the clock, speaks through the face · first: ch7_union_terminal
*Lives in a room behind the twelve-foot dial and oils the hands by hand.*
- **Greeting:** *(a small door opens in the IX)* Mind the minute hand. It doesn't stop for anybody.
- **High honor:** You climbed up here to warn me and not to shoot from my clock. I'll hold the hand for you. Thirty seconds. That's all time allows.
- **Low honor:** If you fire from my clock face, I will personally make you late for something.
- **Arc:** `ch7_union_terminal`: the set piece crosses the roof as the clock strikes; high honor, Balthazar stops the minute hand for thirty seconds, which is the window to drop onto the *Iron Sovereign*. "Time will forgive me. Time forgives nobody else."

**111. Jarvis Tolbert** (`chr_jarvis`) · redcap porter, Union Terminal · voice: quick, dry, tells you which trunk is yours before you say · first: ch7_the_big_city
*Has carried every celebrity's luggage in and out of the Terminal and keeps their secrets in the same order.*
- **Greeting:** Bag, sir? No bag. That's a first for a man in your boots. They're good boots.
- **High honor:** I'll carry the lady's case and yours for nothing. You were about to try and tip me a dollar. Don't. Tip me a nickel like a normal man.
- **Low honor:** Carry your own bag. I hear you're learning.
- **Arc:** `ch7_union_terminal`: knows the baggage tunnels under the platforms; high honor, he leads Hob and the horses through them into the concourse.

**112. Rollie Banks** (`chr_rollie`) · bootblack, 12, at the Terminal steps · voice: rapid patter, reads boots like a scout · first: ch7_the_big_city
*Shines four hundred pairs a day and knows everybody's life story by their soles.*
- **Greeting:** Shine, mister? Nickel. Your boots say you came in from the swamp, then the desert, then the swamp again.
- **High honor:** These are handmade. Somebody loved these boots once. I'll do 'em proper. No charge for loving.
- **Low honor:** Dime. And I'm not doing the heel. The heel looks guilty.
- **Trust:** *(Hen present)* She read my boots before I read hers! Lady, teach me. *(Hen, after a long look: "Sit." Trust +1.)*

**113. Mr. Dunstan Pye** (`chr_dunstan_pye`) · clerk of the Lost Property Office · voice: mournful custodian of the forgotten · first: ch7_the_big_city
*Keeps every object anyone has ever left at Union Terminal, catalogued, dusted and waiting.*
- **Greeting:** Lost something? Everyone has. Describe it.
- **High honor:** Wait. Wait there. *(returns with a small trunk)* Item 1887-4410. Left on platform two the night of the eleventh of May, 1887, by a young man who ran for a horse and not a train. Initials C.P.H. Your size of boot.
- **Low honor:** If you can't describe it, it isn't yours. And you look like a man who describes other people's things.
- **Arc:** `ch7_the_big_city`: optional heirloom trunk (contents: a school cap, a fencing glove, an unsent letter to his mother, and a book of Latin verse whose margins are full of a twelve-year-old's careful drawings of trains being robbed). A straight beat.

**114. Mavis Kettering** (`chr_mavis`) · waitress at the Terminal lunch counter · voice: pencil behind the ear, coffee in every hand · first: open world
*Has served every train crew on the H.T. for nineteen years and knows the timetable better than the stationmaster.*
- **Greeting:** Sit down, the 3:40's late, you've got twelve minutes, pie's apple.
- **High honor:** You stacked your plate and said thank you. Here's the end of the apple. The end is the best bit. I save it for nobody.
- **Low honor:** Coffee's cold. It'll stay cold. That's for you specially.
- **Cover:** *(early free roam, gang present)* `[HABIT CHECK: tucks napkin into collar, folds it on leaving / wipes on sleeve | -2]` Mavis: "Folded? Nobody folds. You'll be leaving a calling card next."

**115. Signalman Ewart Blythe** (`chr_ewart`) · signalman in the Terminal tower · voice: levers before words · first: ch7_union_terminal
*Throws the points for the busiest yard in the Territory and has never let two trains meet that shouldn't.*
- **Greeting:** Can't stop. Lever nine. Can't stop. Lever twelve. What do you want?
- **High honor:** If a big engine needs a clear road out of the station, lever fourteen. I didn't tell you. I'll be having my tea at the critical moment.
- **Low honor:** I'll put you on a siding. A long one. It goes to a field.
- **Arc:** `ch7_union_terminal` → `ch7_through_the_wall`: high honor, the exhibition line points are already set for the *Iron Sovereign* ("lever fourteen"); low honor, Cash must fight up the tower to throw them himself.

### Grand Terminus: The Exposition (the Palace of Progress and the Exposition Grounds)
Forty acres of pavilions, fountains, a balloon field and the great glass Palace of Progress, where the
display locomotives stand on a turntable and the Convention sits in tiers. `ch7_through_the_wall` and
`ch7_roll_call` end here.

**116. Director Philander Goodbody** (`chr_philander`) · Director of the Exposition · voice: reads from the official programme as if it were scripture · first: ch7_the_big_city
*Has planned the Exposition to the minute for four years and has no contingency for a locomotive entering through a wall.*
- **Greeting:** Welcome to the Exposition. Item four: the visitor is welcomed. Item five: the visitor proceeds to the Hall of Agriculture.
- **High honor:** You followed the arrows. All the arrows. In order. *(moved)* You're the first.
- **Low honor:** You're not in the programme. People not in the programme are asked to leave by the exit, which is item ninety.
- **Arc:** `ch7_through_the_wall`: on the programme for 4:00: "Item 212: the Acting Chairman's address." 4:01: "Item 212a: locomotive." He writes it in himself, in pencil, weeping. `ch7_roll_call`: insists the ending choice be entered in the minutes "under the correct item".

**117. Mrs. Agathe Stromberg** (`chr_agathe`) · engineer of the display turntable and the exhibition spur · voice: practical, cross, entirely right · first: ch7_roll_call
*Built the Palace turntable and does not want it used for a duel.*
- **Greeting:** Don't stand on the turntable. It's not for standing. It's for turning engines, and it's very good at it.
- **High honor:** If you're going to fight on my turntable, at least let me balance it. *(she throws a lever)* There. Now it'll turn smooth. Try not to die on it; it's my best work.
- **Low honor:** If you damage that bearing I'll bill your estate. You have an estate, I'm told. A big one.
- **Arc:** `ch7_roll_call`: the final duel with Coldwell happens on her turntable; high honor, she controls its rotation to give Cash the sun behind him (a scripted FOCUS edge). Epilogue: Winnie hires her in Cousin and People's Line endings.

**118. Professor Aurelius Swink** (`chr_aurelius`) · exhibitor: the Patent Self-Tying Cravat · voice: wildly optimistic about his own invention · first: ch7_the_big_city
*Has invented a clockwork cravat that ties itself, and occasionally keeps going.*
- **Greeting:** Behold! The cravat of the future! It ties itself. Stand back. Sometimes it ties the man next to you.
- **High honor:** You'd be my ideal model. You've the neck of a man who's worn a cravat since birth. Would you? Just for the demonstration?
- **Low honor:** I'm putting the cravat on you. On the TIGHT setting.
- **Cover:** *(early free roam, gang present)* `[HABIT CHECK: corrects the knot ("That's not a Windsor, it's a half-Windsor and it's lopsided.") / "That's a knot." | -5]`
- **Arc:** `ch7_roll_call`: Mrs. Plunkett: "Somebody find him a cravat." Aurelius runs forward. It ties itself perfectly, for once, and then keeps going. Mr. Quiet cuts it with a card.

**119. Mrs. Esther Kolb** (`chr_esther`) · exhibitor: the Pneumatic Letter Express · voice: brisk, mechanical, proud · first: ch7_the_big_city
*Has piped brass message canisters to every pavilion in the Exposition, and now everyone gets everyone else's post.*
- **Greeting:** Letter for you. *(a canister arrives)* No, that's for the Hall of Agriculture. *(another)* That's for you.
- **High honor:** You've got a canister. It's from a Mrs. H. Harrowgate. She's at the townhouse. She's piped it here. She's piped eleven. They all say "SIT UP".
- **Low honor:** Your canister's gone to the Hall of Livestock. I'm leaving it there. A bull will read it.
- **Arc:** `ch7_roll_call`: during the finale, canisters arrive in Cash's hands from Honoria ("PROUD. STILL CROSS. SIT UP."), from Winnie ("LEDGER PAGE 41, SAY IT LOUD"), and from Pomfrey ("Your hat, sir, is under seat 9.").

**120. Mr. Japheth Lumm** (`chr_japheth`) · exhibitor: the Moving Pavement · voice: defensive, enthusiastic · first: open world
*His moving walkway is the marvel of the age, except it only moves backwards.*
- **Greeting:** Step aboard the Moving Pavement! Step aboard! ...It goes the other way. That's the marvel.
- **High honor:** You walked the whole thing and got nowhere and didn't complain. You understand progress, sir.
- **Low honor:** I'll set it to FAST. You'll end up in last week.

**121. Miss Dagny Lund** (`chr_dagny`) · exhibitor: the Lund Steam Thresher, from Humble Pie · voice: plain, practical, unimpressed by the Exposition · first: ch7_the_big_city
*A farmer's daughter from Buttermilk Valley showing a thresher she built, and asking every railroad man she meets about freight rates.*
- **Greeting:** It threshes. It's not pretty. Farming isn't pretty. Ask me about freight rates.
- **High honor:** You asked what the H.T. charges a Humble Pie farm to ship a ton of wheat. Nobody from the railroad asks that. You don't look like you're from the railroad. *(beat)* Do you?
- **Low honor:** You're the sort who rides through the orchards with his gang and doesn't shut the gate.
- **Trust:** *(after the reveal)* So it's you. You're the railroad. *(holds out a ledger)* Freight rates. Read them. Out loud. Now.
- **Arc:** Epilogue: freight rates appear on the agenda of the first board meeting in Chairman (high honor), Cousin and People's Line.

**122. Mr. Fortunato Gallo** (`chr_fortunato`) · head waiter of the Convention banquet · voice: ceremonial, unhurried, sees every fork · first: ch7_the_big_city
*Has served nine hundred courses at four Conventions and can spot a gentleman by how he lifts a glass.*
- **Greeting:** Signore. You are not on my list. Nobody in boots is on my list.
- **High honor:** You stood when the lady sat. Even in boots. I will find you a chair. I will find you a good chair.
- **Low honor:** For you, the table by the kitchen door. It swings. Often.
- **Cover:** *(early free roam, gang present)* Ah, you've seen the Convention setting before! You reached for the fish knife before I'd laid it. *(Cover -5)*

**123. Mr. Valdemar Krog** (`chr_valdemar`) · ice sculptor · voice: urgent, fatalistic about melting · first: ch7_the_big_city
*Is carving a life-size ice statue of the heir from Cosimo Brightwater's portrait, and it melts a little more every hour.*
- **Greeting:** Don't breathe on it. Everything I make is dying. Hello.
- **High honor:** He looks like you, the ice heir. *(squints)* A lot like you. You've the same jaw. The ice one's colder.
- **Low honor:** I'll carve your likeness too. In the slush bucket.
- **Arc:** `ch7_roll_call`: the ice heir has melted to just its hat and boots by the time Cash arrives, which is, in the Walk-Out ending, the final shot of the floor.

**124. Miss Pomona Treacher** (`chr_pomona`) · confectioner, sugar-work artist · voice: whisper-quiet, steady-handed, deadly serious about sugar · first: ch7_the_big_city
*Has built a four-foot sugar replica of the* Iron Sovereign *for the Convention banquet.*
- **Greeting:** Shh. Don't walk heavy. The cowcatcher is spun sugar.
- **High honor:** You may have the whistle. It's barley sugar. I made two. I only meant to make one.
- **Low honor:** If you touch the boiler, I'll know. I always know.
- **Arc:** `ch7_through_the_wall`: the real *Iron Sovereign* comes through the wall beside the sugar one. Pomona does not move from the table. The sugar engine survives. The banquet does not.

**125. Lot Hargraves** (`chr_lot`) · Exposition lamplighter · voice: slow, gentle, measures the evening in lamps · first: open world
*Lights four hundred lamps every evening, in the same order, and knows the grounds better than the Director.*
- **Greeting:** Evening. Two hundred and eleven. *(lights it)* Two hundred and twelve.
- **High honor:** If you're ever being chased through the grounds, the lamps on the east walk are mine to put out. I'll be late with them.
- **Low honor:** I'll leave every lamp burning where you're standing. All night.
- **Arc:** `ch7_terminus_by_night`: high honor, the east walk is dark when the tram reaches the fireworks rehearsal.

**126. Dorran Brack** (`chr_dorran`) · Ironside guard posted at the Exposition gates · voice: flat, venal, bored · first: ch7_the_big_city
*An Ironside man who hates the posting, the coat and Coldwell, in that order, and can be bought.*
- **Greeting:** Move along. Gate's closed to the public. You're the public.
- **High honor:** *(confused)* You're supposed to be the bad one. You gave a kid your hat on the Boulevard. I saw it. Move along anyway.
- **Low honor:** I've got your picture in my coat. Ironside pays well for pictures that stop moving.
- **Arc:** `ch7_the_big_city`: bribable ($20) for the grounds layout. `ch7_through_the_wall`: on the gate as the *Iron Sovereign* approaches; he takes one look, drops his rifle, and walks home. He is not seen again. Epilogue: a letter to Coldwell's successor: "I quit. — D. Brack."

**127. Signora Ludovica Ferraz** (`chr_ludovica`) · fireworks master of the Exposition · voice: lyrical about explosions · first: ch7_terminus_by_night
*Has designed the closing-night display and calls every rocket "my darling".*
- **Greeting:** Don't smoke here, my darling. Not you. The rockets. I talk to the rockets.
- **High honor:** Your dynamite friend. The loud one. She's a poet. Send her to me after this. We'll make the sky cry.
- **Low honor:** If you set off my display early, I'll set you off. Very beautifully.
- **Trust:** *(Goldie present)* *(Goldie and Ludovica discuss strontium for six minutes.)* GOLDIE: "She says I'm a poet." CASH: "You are." GOLDIE: "Shut up."
- **Arc:** `ch7_terminus_by_night`: the tram reaches the rehearsal and the display goes off early; high honor, Ludovica aims the finale to blind the Ironside riflemen ("for my darlings!").

**128. Mr. Leander Hobbs** (`chr_leander_hobbs`) · herald of the Convention · voice: booming, ceremonial, pronounces every railroad's full legal name · first: ch7_roll_call
*Announces each delegation at the doors of the Palace and has practised the full name of every railroad in the country, including the very long ones.*
- **Greeting:** Name and railroad, sir. Full legal name. I'll know if you abbreviate.
- **High honor:** I'll announce you properly, sir, whatever you're called today. Everyone deserves a proper announcement once.
- **Low honor:** I'll announce you as "a person". In my announcing voice. It's devastating.
- **Arc:** `ch7_roll_call`: as the *Iron Sovereign* bursts in, he announces it without pause: "THE HARROWGATE TRANSCONTINENTAL. BY THE SIDE WALL."

**129. Mr. Ogden Treadway** (`chr_ogden`) · delegate of the Pumpkin Valley & Atlantic, the smallest railroad at the Convention (eleven miles) · voice: proud, provincial, thrilled to be here · first: ch7_the_big_city
*Runs eleven miles of track, two engines and a goat, and has been seated behind a pillar for nine Conventions.*
- **Greeting:** Ogden Treadway, Pumpkin Valley & Atlantic! Eleven miles! Doesn't reach the Atlantic! Doesn't reach Pumpkin Valley either, quite!
- **High honor:** You're the first gentleman here who's asked about my railroad. Would you like to see a photograph of the goat?
- **Low honor:** Big railroads. Big men. Big mouths. My eleven miles were built honest. Can't say the same for the big ones.
- **Arc:** `ch7_roll_call`: in the People's Line ending, he is the first delegate to stand and second the sale of the Big Lonesome Branch, "as one small line to another".

**130. Mrs. Ruthanne Beasley** (`chr_ruthanne`) · President of the Coastal Narrow Gauge, the only woman delegate · voice: dry, sharp, done with the Board · first: ch7_the_big_city
*Inherited her railroad from her husband and tripled it, and has been introduced at every Convention as "Mr. Beasley's widow".*
- **Greeting:** Mrs. Beasley, President, Coastal Narrow Gauge. Not "the widow". The President.
- **High honor:** You called me President without being told twice. You'd be surprised how rare that is. Or no, you wouldn't. You're a Harrowgate. You've seen how they do it.
- **Low honor:** Another boy who thinks a railroad is a toy. My husband was one. I sold his toys and bought engines.
- **Arc:** `ch7_roll_call`: in the Cousin and People's Line endings, she is first on her feet to acclaim Winnie, and the floor follows.

### Grand Terminus: The Merchants' Quarter and Cathedral Square
Shops, banks, the master gunsmith, the bookmakers' pitches, and the cathedral where Cornelius Phineas
Harrowgate IV was christened in a lace gown that took Sloane & Sons four months. The Square is the busiest
place in the Territory for running into someone from your old life.

**131. Mr. Lothar Kastner** (`chr_lothar`) · master gunsmith of Grand Terminus (tier 3 upgrades) · voice: exact, reverent about metal, never in a hurry · first: ch7_the_big_city
*The finest gunsmith in the Territory; regards a revolver as a promise made in steel.*
- **Greeting:** Put it on the bench. Gently. *(looks for a long time)* Who filed this crest off? An animal?
- **High honor:** You keep it clean and you don't shoot what you don't need to. It shows in the wear. I'll do the work at cost. A gun like this deserves a good man. It has one.
- **Low honor:** I'll work on it. I'll charge you for the work and for my conscience.
- **Cover:** *(early free roam, gang present)* This frame was made in our own shop, sir, in '84, for the young Mr. Harrowgate's twenty-first. I made it. *(Cover -10; Blame: "Won it in a card game." Lothar: "From whom?" "...A Prussian.")*
- **Arc:** `ch7_the_big_city`: the master gunsmith (advanced engraving and custom parts; gunplay agent owns the data). If Cash brings the heirloom revolver, Lothar offers to restore the crest. Choice is cosmetic but tagged: restored crest is seen in `ch7_roll_call` cutscenes.

**132. Miss Signy Kastner** (`chr_signy`) · engraver, Lothar's daughter and heir to the bench · voice: quick, bright, a little reckless · first: ch7_the_big_city
*Engraves anything on anything, and has a waiting list of rich men who want stags on their shotguns.*
- **Greeting:** Engraving? Stags, scrolls, initials, mottos. No mermaids. I'm sick of mermaids.
- **High honor:** I'll engrave whatever you like. Free. Something true. Most men ask for something they wish was true.
- **Low honor:** I'll engrave your name on it. Spelled wrong.
- **Trust:** *(after the reveal)* Your mottos? I could put the family one on. "Onward, Upward, Outward". Or your Captain's. What's her one? "Step Twelve"? *(she engraves it. The player may choose.)*

**133. Mrs. Adah Quickly** (`chr_adah`) · bookmaker on Cathedral Square · voice: prim, crisp, a chalkboard in her soul · first: ch7_the_big_city
*Has made the book on the heir's appearance for six years and has never paid out.*
- **Greeting:** Nine to one against the heir. Two to one on the Acting Chairman. Even money on rain.
- **High honor:** Between ourselves, I've a dollar on the heir at the long odds. I like a story with a good ending. Don't tell my husband. He's a realist.
- **Low honor:** I'll give you odds on yourself. Eight to one you hang. Eleven to one you're Plunketted first.
- **Cover:** *(early free roam, gang present)* Would the gentleman like to put a dollar on the heir? You have the look of a man with inside knowledge. *(Cover -2)*
- **Arc:** Odds move with the chapter (see Peleg Ashby). `ch7_roll_call`: she pays out at 20 to 1 and faints on the Square. The *Clarion* runs it as "BOOKMAKERS APPEAR TO FAINT".

**134. Bishop Godfrey Amberley** (`chr_godfrey_amberley`) · Bishop of the Cathedral of the Patient Heart · voice: warm, old, remembers every baby he's held · first: ch7_the_big_city
*Christened Cornelius Phineas Harrowgate IV in 1863. The baby bit his stole.*
- **Greeting:** God keep you, my son. You've a face I've seen before. Over a font.
- **High honor:** Whatever you are now, my son, you're kinder than you were. You bit me, you know. Aged five weeks. I've been praying for you ever since. It seems to be working.
- **Low honor:** I baptised you, child. I'm beginning to think the water missed.
- **Cover:** *(early free roam, gang present)* Cornelius! It IS Cornelius! *(Cover -10; Blame: "Cornelius is the sleepy one, Father." The Bishop turns to Corny, who receives a blessing with great courtesy.)*

**135. Mr. Ivo Tench** (`chr_ivo`) · verger of the Cathedral, keeper of the registers · voice: dust and whisper · first: ch7_the_big_city
*Keeps every baptismal, marriage and burial register since 1802 and reads them for pleasure.*
- **Greeting:** Shh. Registers are sleeping. Speak softly or they'll wake up with errors.
- **High honor:** Would you like to see an entry? 1863. "Cornelius Phineas, son of Cornelius Phineas and Honoria Harrowgate. Godparents: the Board." The whole Board. Seven godfathers. It explains a great deal.
- **Low honor:** Your name won't be in my registers. Not the marriage one, anyway.
- **Arc:** `ch7_the_courthouse`: the register entry is accepted as identity evidence by Judge Stroud (he insists on the original). Ivo carries it across the Square in a velvet bag under gunfire.

**136. Mr. Gerrit Van Ness** (`chr_gerrit`) · pawnbroker in the Merchants' Quarter · voice: weary, fair, values everything twice · first: open world
*Has seen every heirloom in the city come through his window twice: once going in, and once going back out.*
- **Greeting:** Buying or selling? Selling. Everybody's selling. Put it on the felt.
- **High honor:** Gold cufflinks, crest filed off. Same as a pair that came through a shop in Adequate this summer, the Adequate man says. You're working your way through a set? I'll give you a fair price. Fair, mind.
- **Low honor:** Half what it's worth. Take it or carry it.
- **Cover:** *(early free roam, gang present)* You don't haggle. Rich men who've gone broke never haggle. They think it's rude. *(Cover -5)*

**137. Madame Odile Fournier** (`chr_odile_fournier`) · milliner and hatter · voice: judges you from the brim down · first: open world
*Has made hats for every head on the Heights and can tell your fortune by your hat size.*
- **Greeting:** Seven and three-eighths. Don't tell me. Seven and three-eighths and a very bad hat.
- **High honor:** I'll block it for nothing. A good man deserves a hat that sits square.
- **Low honor:** I'll sell you a hat. It'll be ugly. It'll be expensive. It'll be both on purpose.
- **Cover:** *(early free roam, gang present)* Seven and three-eighths. Same as the young Mr. Harrowgate. I have his block in the back. *(Cover -5)*

**138. Mr. Arno Wexley** (`chr_arno`) · bootmaker · voice: mournful about leather · first: ch7_the_big_city
*Made Cash's boots when he was twenty-three, and would know them anywhere, even resoled badly.*
- **Greeting:** Boots, sir? *(looks down)* ...Oh. Oh, those are my boots. What have you done to my boots?
- **High honor:** They've walked a long way for good reasons, I can tell. I'll resole them properly. Nobody should have to wear their own repairs.
- **Low honor:** I'm not touching them. They've been places I wouldn't send a dog.
- **Cover:** *(early free roam, gang present)* Those are mine, sir. Last made for a Mr. C. Harrowgate, Ample Heights, '86. *(Cover -10. Hen, quietly: "Told you.")*

**139. Mr. Edmund Lark** (`chr_edmund_lark`) · floorwalker at Bastable's Emporium, the city's department store · voice: obsequious, swift, eyes on your hands · first: open world
*Can sell anything to anyone and spot a shoplifter by the way they look at gloves.*
- **Greeting:** Good afternoon, sir. Gloves? Hats? A coat that doesn't smell of a horse?
- **High honor:** For you, sir, the courtesy discount. It's for people who say please. You're the third this year.
- **Low honor:** Sir will keep his hands where Mr. Lark can see them.
- **Cover:** *(Plunketted evening dress equipped, gang present)* Ah, sir is dressed for the Club already! May I suggest something less formal for the... *(sees the gang)* ...for your friends? *(Cover -5)*

**140. Miss Clarabel Tate** (`chr_clarabel`) · teller, head office of the Harrowgate Savings & Trust · voice: fast, precise, afraid of her own ledger · first: ch7_the_big_city
*Has typed the balance of a dormant account labelled C.P.H. IV every quarter for six years and never seen the holder.*
- **Greeting:** Deposit or withdrawal? Withdrawal requires identification. Deposit requires nothing. We love deposits.
- **High honor:** I read about Last Resort. Our branch manager fainted with joy. He's been talking about it for weeks. *(lowers voice)* I'd like to faint with joy. Nothing ever happens here.
- **Low honor:** If you're here to rob us, the vault is downstairs and very boring. Please don't make me fill in the form.
- **Trust:** *(after `ch5_one_last_job`)* Account C.P.H. IV is still open. Would the account holder like it closed? Or... given to someone? *(If Cash names the Captain: the gang learns later; Trust +2, and the Captain's coffee can line changes in the epilogue.)*

### Delta outskirts: Good Intentions (mill town)
A cotton mill town on the north bank, built by the H.T. for its workers and named by a board member who
thought it sounded kind. Town-line sign: *"We meant well."* Chalked underneath: *"Didn't we."*

**141. Mr. Hollister Brigg** (`chr_hollister`) · superintendent of the Good Intentions Mill · voice: pious about productivity · first: open world
*Believes efficiency is a moral virtue and twelve-hour shifts are "a sort of prayer".*
- **Greeting:** Every spindle a hymn, sir. Every bale a sermon. Every minute you stand there, a cent.
- **High honor:** You're a curious sort. You asked how much the girls are paid. Nobody asks. *(beat)* Don't ask again.
- **Low honor:** Ironside keep an office in my mill, sir. They'd be pleased to meet you.
- **Arc:** Epilogue: in Cousin and People's Line endings, the mill is sold to its workers and he is retained as "Superintendent of Asking Nicely".

**142. Rhoda Pennington** (`chr_rhoda_pennington`) · spinner and organiser of the mill girls · voice: hoarse from shouting over looms · first: open world
*Is organising two hundred spinners for a ten-hour day and has a list of every lie the superintendent has told.*
- **Greeting:** You look like a man who could carry a sign. Can you carry a sign?
- **High honor:** You put money in the strike fund and didn't sign your name. Everybody signs. Signing is the point. *(beat)* Thank you.
- **Low honor:** You look like the H.T. sent you. Did the H.T. send you? You've got the hands for it.
- **Trust:** *(after the reveal, gang present)* So the H.T. DID send you. Twenty years late and wearing a dirty hat. *(beat)* Carry the sign.

**143. Reverend Amity Coles** (`chr_amity`) · pastor of Good Intentions Chapel · voice: gentle, ironic, has seen too many good intentions · first: open world
*Preaches a sermon every week on the road to somewhere, paved with something, and the mill owners never notice.*
- **Greeting:** Welcome, friend. We're a town of good intentions. We'd like a few results.
- **High honor:** You mended the chapel roof and didn't wait to be thanked. That's not an intention. That's a result.
- **Low honor:** I'll pray for you. You'll need something better than intentions.

**144. Dr. Bertil Nyquist** (`chr_bertil`) · company doctor at the mill · voice: overworked, blunt, secretly on the workers' side · first: open world
*Treats lint lung and loom fingers for two hundred workers on a budget meant for twenty.*
- **Greeting:** If you're not bleeding, wait outside. If you're bleeding, also wait outside; there's a queue.
- **High honor:** You brought medicine. Real medicine, not tonic. *(reads the label)* From Dr. Fung on the Row. Thank you. Tell her I said she was right.
- **Low honor:** Mind you don't need me. I've a long queue and a short temper.

**145. Mattie Fisk** (`chr_mattie`) · doffer at the mill, 12 · voice: tired, sharp, wants school more than anything · first: open world
*Works twelve hours a day changing bobbins and reads every scrap of newspaper that blows through the yard.*
- **Greeting:** Mister. Is that a newspaper? Can I have it when you're done?
- **High honor:** You paid for the school. For the whole year. Mama cried. I didn't. I'm going to read EVERYTHING.
- **Low honor:** You're like the man who owns the mill. You look at me like I'm a spindle.
- **Arc:** Played straight. If Cash pays her school fees ($30, a side activity), she appears in the epilogue in Second Thoughts, reading the *Gazette* aloud to the old men on the porch, correcting its revisions.

**146. Eamon Tully** (`chr_eamon`) · keeper of the mill-race lock · voice: unhurried, fishes while he talks · first: open world
*Has kept the lock for thirty years and catches his supper in it.*
- **Greeting:** Lock opens at the hour. Fish bite at the half. I live in between.
- **High honor:** Sit. Fish. You don't have to talk. Most men can't manage that.
- **Low honor:** I'll open the lock when I'm ready. And I'm never ready for you.

**147. Clarence Pruitt** (`chr_clarence`) · keeper of the Good Intentions company store · voice: apologetic, trapped, decent · first: open world
*Runs the store that takes the mill's scrip at a ruinous rate and hates every sale.*
- **Greeting:** Scrip or coin? Coin's better for you. I'm not allowed to say that.
- **High honor:** If you're going to rob the company store, do it on a Friday. That's when the scrip ledger's in the safe. I'm not allowed to say that either.
- **Low honor:** Prices are on the wall. They're terrible. I'm sorry. They're more terrible for you.

### Delta outskirts: Still Afloat (levee village)
A fishing village on the last ridge of land before the Gulf, kept dry by a levee its people built
themselves and the H.T. now wants to buy. Black and Creole fishing families, a Filipino shrimp-drying
camp on stilts, a boatyard, a school. Town-line sign: *"So far."*

**148. Captain Josephus Baptiste** (`chr_josephus`) · captain of the levee crew · voice: measured, river-wise, reads the water like a ledger · first: open world
*Measures the river against the levee every morning and has never been wrong about a flood.*
- **Greeting:** River's up four inches. We're up five. Still afloat. Morning.
- **High honor:** You filled sandbags all night with my crew and didn't ask for a cent. Come back for the fish fry. You've earned the head of the table.
- **Low honor:** We built this levee. Every shovel. If you're from the men who want to buy it, the river's that way.
- **Trust:** *(after the reveal)* The H.T. offered us a dollar an acre for this ridge last spring. *(looks at Cash)* You going to make them offer more, or are you going to make them stop asking?
- **Arc:** Epilogue: in Cousin and People's Line endings, the H.T. withdraws its offer for the ridge; in Chairman (high honor), it pays to raise the levee; in Chairman (low honor) and Walk-Out without the Ledger, the land agent's sign is still there.

**149. Mama Odette Lavalle** (`chr_odette_lavalle`) · midwife and herbalist of Still Afloat · voice: calm, amused, has delivered half the village · first: open world
*Has delivered every child born on the ridge for thirty years and calls them all by their birth weight.*
- **Greeting:** Come in, come in. You look like a nine-pound baby that grew up and got in trouble.
- **High honor:** You carried Josephine's boy two miles to my door in the storm. That's a man. Sit. Gumbo.
- **Low honor:** I brought the whole village into the world. I can show you out of it.

**150. Mariano Lagman** (`chr_mariano`) · foreman of the shrimp-drying platforms · voice: cheerful, practical, counts shrimp by the acre · first: open world
*Runs the stilt platforms where the village dries shrimp in the sun, and has outlasted three hurricanes and an H.T. inspector.*
- **Greeting:** Mind your boots on the platforms. Shrimp's slippery. So's the H.T. inspector. He fell in.
- **High honor:** You helped turn the shrimp before the rain. Here. A whole sack. It keeps a year. Your camp will smell of it all winter. You're welcome.
- **Low honor:** You walk on my shrimp, you pay for my shrimp. Twice.

**151. Miss Ruby Fontenot** (`chr_ruby`) · schoolteacher of Still Afloat · voice: bright, firm, laughs at her own jokes first · first: open world
*Teaches forty children in a one-room school on stilts and refuses to let a single one leave without reading.*
- **Greeting:** Hat off in the schoolhouse. Even outlaws. Especially outlaws.
- **High honor:** You read to the little ones for an hour. With voices. Different voices. You did a very good duchess.
- **Low honor:** Children, this is what we call a cautionary example. Look at him and remember.

**152. Théophile Guidry** (`chr_theophile`) · boatbuilder · voice: slow, swears gently at wood · first: open world
*Builds the best skiffs in the Delta and refuses to sell to anyone who calls a boat "it".*
- **Greeting:** That's not an "it". That's Jeanne. She's not finished. Neither are you.
- **High honor:** You called her "she" without being told. You'll have the next one at cost.
- **Low honor:** I'll sell you a boat. It'll be called "It". It'll sink out of spite.
- **Arc:** `ch7_terminus_by_night`: if Cash bought a Guidry skiff, it is the boat the Bottomfeeders use for the extraction (cosmetic swap).

**153. Old Ulysse Thibodeaux** (`chr_ulysse`) · fiddler at the Saturday dances · voice: plays mid-sentence, never finishes either · first: open world
*Has played every Saturday dance on the ridge for fifty years and claims his fiddle is older than the river.*
- **Greeting:** *(fiddle)* Dance Saturday. *(fiddle)* You dance? *(fiddle)* Doesn't matter. *(fiddle)*
- **High honor:** You danced with Mama Odette AND her mother. Both. In one song. That's a man who understands the ridge.
- **Low honor:** *(plays something very slow and very sad, at him)*
- **Trust:** *(Amos present)* That fiddle boy holds his bow like he's mad at it. *(beat)* He is? Good. Let me show him how to be mad properly.

**154. Mr. Crawford Haslam** (`chr_crawford`) · land agent for Harrowgate Savings & Trust · voice: soft, reasonable, a Harrowgate handshake made flesh · first: open world
*Is buying up the ridge for "a regrettable but necessary relocation" under the Plan of Consolidation.*
- **Greeting:** Lovely ridge. Lovely people. Lovely price, if they'd only see it. Good day.
- **High honor:** You seem a reasonable man. Perhaps you could explain to them that a dollar an acre is a kindness. *(If Cash refuses: honor +2.)*
- **Low honor:** If you're the sort of man who can be paid, I'm the sort of man who pays. Ironside, too, if it comes to it.
- **Trust:** *(after the reveal)* Mr. Harrowgate! At last. I report to your uncle, sir, but in a sense I work for you. *(If Cash tears up his offer book: honor +5, Trust +1.)*
- **Arc:** A recurring Consolidation face across the Delta. Epilogue: arrested with Thaddeus if `ledger_delivered` (he's on page 41).

---

## MUDCAT BAYOU

The south: cypress, moss, black water, stilt shacks, gators, and more channels than any map has ever
agreed on. Chapter 6 is exile here. Cash arrives with Corny and no money; the Bayou is where he earns his
first honest wage and where the gang, exiled from him, eventually hides. Trust rises through what Cash
*does*; townsfolk are how word gets back. Bayou families are mostly Cajun and Creole, with Black,
Choctaw and Filipino neighbours; nobody's accent is spelled out, and nobody here has ever been impressed
by a railroad.

Town-line sign at Crawdad Landing: *"We were here first. The gators were here before that. Ask them."*

### Crawdad Landing
The bayou village and Chapter 6 hub: a crawfish dock, a scale house, a chapel with a poor box, a general
store, a post office, the Gator's Patience saloon, and, moored at the end of the dock, a neat grey
houseboat whose tenant everyone takes for a retired undertaker (it is Mr. Wren).

**155. Delphin Arceneaux** (`chr_delphin`) · crawfish buyer at the Landing scale house · voice: weighs every word like a catch · first: ch6_crawdad_landing
*Has bought every crawfish caught on the bayou for thirty years at a price he calls "fair" and everyone else calls "Delphin's".*
- **Greeting:** Put 'em on the scale. Don't put your thumb on the scale. I'll know. I'm the scale.
- **High honor:** You sorted out the dead ones before I asked. Honest catch. I'll pay you a penny more a pound. Don't tell anybody. They'll want a penny.
- **Low honor:** Your crawfish look stolen. I don't know how a crawfish looks stolen. Yours do.
- **Trust:** *(word gets back)* I told the woman with the spyglass you've been on my scale every morning for a week. Didn't miss one. *(Trust +1 after the first week of trapping.)*
- **Arc:** `ch6_crawdad_landing`: he pays Cash his first honest wage: forty cents. He counts it into his palm. Cash stares at it. Delphin: "It's forty cents, friend. It doesn't do tricks." Later visits: the price per pound is Cash's best bayou income until `ch6_stiltwater`.

**156. Widow Eulalie Breaux** (`chr_eulalie`) · rents skiffs at the end of the crawfish dock · voice: short, unsentimental, fond of her boats · first: ch6_crawdad_landing
*Rents out her late husband's three skiffs and charges extra if you name them wrong.*
- **Greeting:** Skiff's a dime a day. Pole's included. Falling in's free.
- **High honor:** You brought her back cleaner than you took her. Keep her the week. My husband would've liked you. He'd have cheated you at cards, but he'd have liked you.
- **Low honor:** Quarter a day for you. And you're taking the one that leaks.
- **Trust:** *(Corny present)* Your friend there sleeps sitting up in a skiff in the rain. I've never seen the like. Is he a priest?
- **Arc:** `ch6_crawdad_landing`: the skiff for the boat tutorial. `ch6_stiltwater`: high honor, she brings all three skiffs to the evacuation, poling the first herself.

**157. Father Rémy Ancelet** (`chr_remy`) · priest of the Landing chapel, keeper of the poor box · voice: soft, wry, notices coins by sound · first: ch6_crawdad_landing
*Can tell how much is dropped in the poor box by the sound, and who dropped it by the pause beforehand.*
- **Greeting:** God keep you, my son. The roof leaks on the left. Sit on the right.
- **High honor:** Forty cents, the first week. All of it. I heard the pause before you let go. I heard the whole pause.
- **Low honor:** The box is for giving, my son. Not for looking at like that.
- **Trust:** *(if Cash gave the forty cents)* I told the old one, the deacon, when he came asking. He sat in the back pew a long time. *(Trust +2 when Deacon visits in `ch6_stiltwater` prelude.)*
- **Arc:** `ch6_crawdad_landing` main choice: the church box option. If chosen, Rémy writes "40¢, anon." in the parish book, and the book appears in the epilogue in any ending with "Paid back, with interest, anon." beneath it.

**158. Philibert Doucet** (`chr_philibert`) · keeper of Doucet's General Store · voice: tallies aloud, gives credit reluctantly and then forever · first: ch6_crawdad_landing
*Has never refused anyone credit and never forgotten a debt; his ledger goes back to 1851.*
- **Greeting:** Coffee, lamp oil, line, hooks, cartridges. No caviar. Don't ask.
- **High honor:** You paid off old Lacombe's slate with your first week's crawfish money. Why would you do that? *(beat)* Never mind. I know why. I just don't see it often.
- **Low honor:** Cash only. Ha. Cash only, Cash.
- **Trust:** *(Virgil's name comes up)* A nervous man came through in summer and asked me to change four dollars into dimes. Who changes four dollars into dimes? *(It's a clue for `ch6_settling_accounts`.)*

**159. Madame Fifine Robichaux** (`chr_fifine`) · keeper of the Gator's Patience saloon · voice: low, amused, pours before she's asked · first: ch6_crawdad_landing
*Runs the only saloon in the bayou with a gator living under the floorboards, who is called Patience and is the reason for the name.*
- **Greeting:** Mind the boards. Patience is sleeping. Whiskey?
- **High honor:** You don't drink like a man who's lost everything. You drink like a man who just found something. That's on the house.
- **Low honor:** You drink like a man who owes. Pay first.
- **Trust:** *(after `ch6_rain_check`)* Your Lettie came in here soaked through and asked for a whiskey and a pencil. Wrote for an hour. Paid in full. Left the pencil. *(she has kept it)*

**160. Alcide Hébert** (`chr_alcide`) · gator wrestler for the steamboat tourists · voice: showman, but the gators won't play along · first: open world
*Wrestles gators for paying passengers, except the gators have stopped participating.*
- **Greeting:** Ladies and gentlemen! The gator! *(the gator does nothing)* He's thinking.
- **High honor:** You got in the water to help me with Old Tuesday and he let you scratch his chin. Nobody scratches Tuesday's chin. You've got a way.
- **Low honor:** You stand there with that face, I'll introduce you to Tuesday properly.

**161. Miss Azeline Fruge** (`chr_azeline`) · postmistress of Crawdad Landing · voice: brisk, proud of every letter in her keeping · first: ch6_crawdad_landing
*Holds fourteen letters addressed to "Master Cornelius, c/o Any Post Office, The Territory", and has been waiting for him to come in.*
- **Greeting:** Post? Name? Don't tell me "Calloway". Everybody out here's a Calloway this year. It's in the dime novels.
- **High honor:** These are yours. Fourteen. Same lady. Same hand. I've read the outsides so often I feel I know her. She underlines "write".
- **Low honor:** I'll give you your letters. I'll give them to you one a day. You can wait like she waits.
- **Trust:** *(after the reveal)* Fourteen letters from his mother. FOURTEEN. *(to Corny)* Did he ever write back? *(Corny: "He's writing now, ma'am.")*
- **Arc:** `ch6_crawdad_landing` onward: the letters are a collectible set (Honoria's voice, increasingly cross, increasingly tender). If Cash posts a reply from here, `ch7_mother` opens with Honoria holding it.

**162. Évariste Landry** (`chr_evariste`) · crawfish trap maker · voice: slow, technical, joyful about willow · first: ch6_crawdad_landing
*Weaves the best traps on the bayou and teaches the trapping minigame with infinite patience and no praise whatsoever.*
- **Greeting:** You put the bait in the back. In the BACK. A crawfish has standards.
- **High honor:** That trap's almost right. *(holds it up)* Almost. That's the best thing I've said to anybody since my father died.
- **Low honor:** That trap's a disgrace to willow. Do it again.
- **Arc:** `ch6_crawdad_landing`: tutorial NPC for trapping. Epilogue: sends a trap to Second Thoughts, labelled "almost".

**163. Onésime Savoie** (`chr_onesime`) · barber of the Landing · voice: chatty, scrapes as he talks · first: ch6_crawdad_landing
*Gives the cheapest shave on the bayou with the sharpest razor, and the most opinions.*
- **Greeting:** Shave, ten cents. Haircut, fifteen. Advice, free and unstoppable.
- **High honor:** Your first cheap shave, eh? Look at you, flinching. *(gently)* It's all right. It's only a nick. It's a working man's nick. Wear it.
- **Low honor:** I'll shave you. Hold very still. Very, very still.
- **Trust:** *(Scrubbed active)* You smell like a bank lobby. Sit. I'll put some bayou back on you. *(removes Scrubbed for 10¢; a cheaper alternative to a river bath)*

**164. Lulu Boudreaux** (`chr_lulu`) · sells boiled crawfish on the dock, 9 · voice: ruthless businesswoman, tiny · first: ch6_crawdad_landing
*Has decided Cash is her business rival, because he's catching her crawfish.*
- **Greeting:** You're the one catching MY crawfish. I see you. I see you every morning.
- **High honor:** You gave me the little ones you can't sell. That's a merger. We're partners now. Sixty-forty. Me sixty.
- **Low honor:** I'm telling Delphin you put your thumb on the scale. You didn't. I'm telling him anyway.

**165. Gilford Bohanan** (`chr_gilford`) · river guide, Choctaw, knows the back channels · voice: dry, exact, measures white men's maps against the water and finds them wanting · first: ch6_crawdad_landing
*His family's land was surveyed by the H.T. in 1870 as "unoccupied", while they were standing on it.*
- **Greeting:** You want the channel to the Bottomfeeders? Five ways in. Four of them drown you.
- **High honor:** You don't pretend to know where you're going. That's why you'll get there. I'll take you the fifth way.
- **Low honor:** The map says this is all H.T. land. The map said that about my grandmother's porch. Find your own way.
- **Trust:** *(after the reveal)* Your family's surveyors called my family's land empty. *(long pause)* You've got a pen now, I hear. Use it on the right maps.
- **Arc:** `ch6_bottomfeeders`: guides Cash to the flatboat camp. `ch6_the_prosperity`: knows where the riverboat can be boarded unseen. Epilogue: in Cousin and People's Line, the 1870 survey is struck from the H.T. land register (a line in the epilogue newspaper montage).

**166. Placide Leblanc** (`chr_placide`) · agent for the river packet steamers · voice: harried, apologetic, always holding a timetable · first: open world
*Runs the Landing's steamboat office and apologises personally for every boat that's late, which is every boat.*
- **Greeting:** The packet's late. I'm sorry. It's always late. I'm always sorry.
- **High honor:** You helped unload the mail in the rain. If you ever need passage, you're on the manifest under "Cargo, Helpful". No charge.
- **Low honor:** There's no room on the packet. There's no room on any boat. Not for you.

**167. Mrs. Aglaé Mouton** (`chr_aglae`) · Mr. Wren's houseboat neighbour · voice: chatty, maternal, completely wrong about everyone · first: ch6_tea_with_wren
*Believes the polite gentleman in the grey houseboat is a retired undertaker in mourning, and brings him pralines.*
- **Greeting:** You're visiting the undertaker? Poor man. He never sleeps. Grief does that.
- **High honor:** You're a friend of the undertaker's? He's been so lonely. He made tea for two this morning. I think it was for you.
- **Low honor:** He doesn't need your kind of trouble. He's grieving. *(Wren, from the window: "I am, madam. Thank you.")*
- **Arc:** `ch6_tea_with_wren`: her pralines are on the tea tray. Epilogue (`ep_last_invitation`): she arrives at the picnic with pralines, still convinced Wren is an undertaker, and Wren has never corrected her.

**168. Constable Ovide Comeaux** (`chr_ovide`) · constable of Crawdad Landing · voice: drowsy, contented, deeply unambitious · first: ch6_crawdad_landing
*The only lawman in the Territory who has read Cash's wanted poster and decided it's somebody else's business.*
- **Greeting:** You're wanted, I hear. Not by me. I'm fishing.
- **High honor:** Marshal Bligh asked if I'd seen you. I said I see a man every morning working the crawfish honest. She said that's not him. I said no, I suppose not.
- **Low honor:** I'll have to arrest you. *(doesn't move)* After lunch.

**169. Doc Aurèle Melançon** (`chr_aurele`) · the Landing's doctor · voice: tired, careful, charges in eggs · first: open world
*Treats gator bites, snakebite, fever and gunshots for whatever the patient can pay, usually eggs.*
- **Greeting:** You're bleeding or you're not. If you're not, go away. If you are, sit.
- **High honor:** Two eggs. That's the fee. For you I'll take one.
- **Low honor:** Four dollars. In money. Not eggs. You don't look like a man with honest eggs.
- **Arc:** `ch6_stiltwater` aftermath: treats the wounded on the burnt dock. If Deacon is present, Aurèle checks his old wound from `ch2_orchard_fire` and tells him to sit down for once.

**170. Tante Zulma Guilbeau** (`chr_zulma`) · net mender, the Landing's central exchange for gossip · voice: never looks up from the net, misses nothing · first: ch6_crawdad_landing
*Mends nets on the dock all day and knows every rumour on the bayou before it's finished happening.*
- **Greeting:** Sit, sit. Hold this. You're new. No, you're not new. You're the rich boy. Hold this.
- **High honor:** I've been telling everybody you're honest. They don't believe me. I'm usually lying. It's very frustrating for me.
- **Low honor:** I've been telling everybody you're no good. They believe me. I'm usually lying, so it feels nice to be right.
- **Trust:** *(word gets back)* Whatever Cash does on the Landing, Zulma tells the gang's scout by nightfall. Each of the first three honest acts in Chapter 6 is worth Trust +1 via Zulma, capped at +3.

**171. Imogene Spurlock** (`chr_imogene`) · bounty hunter, working the Marshal's reward · voice: flat, contemptuous, professional · first: ch6_crawdad_landing
*Hunts for the money, not the sport, and despises Lady Clementine Ashbury for doing it for fun.*
- **Greeting:** Calloway. Fourteen counts. Three hundred dollars. You look about eleven dollars right now.
- **High honor:** I watched you haul crawfish a week for forty cents a day. I don't know what you are. You're not worth three hundred. I'll wait till you are.
- **Low honor:** Hands where I can see them. I don't do nets and I don't do invitations.
- **Trust:** *(Clementine present, `romance_clementine`)* Ashbury. *(beat)* Ashbury, you're HELPING him? *(Clementine: "It's funnier." Imogene leaves in disgust.)*
- **Arc:** `ch6_crawdad_landing` → `ch6_bligh`: a recurring systemic bounty encounter in the bayou. After `ch6_bligh` (honor high), she tears up the poster: "The Marshal let you go. I'm not more stubborn than the Marshal."

**172. Lafcadio Vey** (`chr_lafcadio`) · ex-riverboat gambler, down on his luck · voice: elegant ruin · first: ch6_crawdad_landing
*Lost his stake on the* Prosperity *to Ophelia Gristle when she still dealt there, and has been "between games" for three years.*
- **Greeting:** Ah. A gentleman. I can tell by the way you pretend not to be one. Cards?
- **High honor:** You let me win and pretended you didn't. Ophelia did that to me once. Then she took everything. I'm watching you.
- **Low honor:** You play like a man who's never been hungry. I'm going to teach you to be hungry.
- **Arc:** `ch6_bottomfeeders`: optional coaching before Ophelia's card game; tells Cash three of his nine tells ("You touch your lapel when you've a good hand. You haven't a lapel. You touch where it would be."). `ch6_the_prosperity`: knows the card salon's layout.

**173. Mrs. Élodie Arnaud** (`chr_elodie`) · washerwoman of the Landing · voice: brisk, scornful, sleeves to the elbow · first: ch6_crawdad_landing
*Washes for half the Landing, and discovers that the man in front of her has never once washed his own shirt.*
- **Greeting:** You want washing done? Five cents a shirt. Or you could do it yourself, like a grown man.
- **High honor:** You learned. Look at that. Wrung out proper. A thirty-year-old man, and that's the first shirt he's washed. I'm going to tell everyone. I'm proud and I'm disgusted.
- **Low honor:** I don't wash for your kind. Do it in the bayou. The gators won't judge.
- **Trust:** *(Lettie present, after `ch6_rain_check`)* He washed his own shirt! *(Lettie, flatly: "He told me he couldn't." Élodie: "He can now. Badly.")*
- **Arc:** `ch6_crawdad_landing`: optional washing minigame (Cash's first). Completing it sets `can_wash_shirt`, referenced in `ch6_rain_check` ("He admits he can't wash a shirt": if set, he says "I couldn't. I can now. Badly.").

**174. Jules Benoit** (`chr_jules`) · gator hunter · voice: low, careful, gives gators full names · first: open world
*Hunts only the gators that have taken somebody's dog, and introduces each to the village afterwards.*
- **Greeting:** Quiet. That's Monsieur Grosbec under the lilies. He ate the Comeaux dog. We're discussing it.
- **High honor:** You held the lantern steady and didn't shoot at shadows. Come out with me again. Grosbec respects calm men.
- **Low honor:** You're too loud for the bayou. Something's going to eat you, and I won't introduce it.

### Stiltwater
A stilt village in the deep swamp: twenty houses on cypress legs, joined by rope bridges, built over
water too deep for horses and too tangled for launches. The gang hides here late in Chapter 6, and
`ch6_stiltwater` burns half of it. Its people are recurring because the village's survival depends on the
siege.

**175. Mother Saturnine Pellerin** (`chr_saturnine`) · eldest of Stiltwater, rents the empty stilt houses · voice: ancient, steady, speaks in decisions · first: ch6_stiltwater
*Has decided who lives in Stiltwater for forty years, and decided to let a gang of train robbers stay because "they paid in coffee".*
- **Greeting:** You're the one they threw out. Come in. We throw people out here too. Then we let them back.
- **High honor:** You came back across those bridges with Ironside behind you to get my grandson down. Whatever the gang decides about you, Stiltwater has decided.
- **Low honor:** You brought fire to my village. Even if they started it, you brought it.
- **Trust:** *(at `ch6_the_vote`)* *(she speaks before the vote, uninvited)* He carried children over burning bridges. I don't know what he was before. I know what he was tonight. *(Trust +3 if Cash protected Stiltwater civilians.)*
- **Arc:** `ch6_stiltwater`: houses the gang; the siege defends her village. `ch6_the_vote`: the speech above. Epilogue: Stiltwater rebuilt, with a rope bridge named after whichever gang member saved most villagers (tracked by the siege).

**176. Ovila Desormeaux** (`chr_ovila`) · rope-bridge builder · voice: tests every bridge by jumping on it · first: ch6_stiltwater
*Has built every bridge in Stiltwater and trusts none of them.*
- **Greeting:** Walk soft on the east bridge. Walk softer on the west. Don't walk on the south. I'm not finished.
- **High honor:** You re-tied the north bridge in the fire with a sailor's knot. Where'd you learn a knot like that? No. Don't say. It held.
- **Low honor:** I'll let you cross. I won't tell you which plank.
- **Arc:** `ch6_stiltwater`: his bridges are the set piece; high honor, he cuts the south bridge behind the gang as Ironside crosses it.

**177. Cyprien Lacombe** (`chr_cyprien`) · fisherman of Stiltwater · voice: gloomy, practical, generous · first: ch6_crawdad_landing
*Lost his boat in a storm last spring and his slate at Doucet's has been growing ever since.*
- **Greeting:** I'd offer you fish. I've no boat. I'd offer you advice. It's "have a boat".
- **High honor:** Somebody paid my slate at Doucet's. Doucet won't say who. Doucet never keeps quiet; it must be somebody he's scared of or somebody he likes.
- **Low honor:** I've nothing left to steal, friend. Except my temper. You can have that.
- **Arc:** `ch6_crawdad_landing` (if Cash paid his slate) → `ch6_stiltwater`: his house burns; if his slate was paid, he fights alongside the gang with a borrowed shotgun.

**178. Noémie Pellerin** (`chr_noemie`) · Saturnine's great-granddaughter, 13 · voice: fierce, curious, impressed by nothing except Pip · first: ch6_stiltwater
*Has decided Pip Lockwood is the most interesting person who has ever come to Stiltwater.*
- **Greeting:** Are you the rich one? You don't look rich. Pip looks rich. Pip bows.
- **High honor:** You're all right. Pip says you taught him to bow. I've decided it's very good.
- **Low honor:** Pip says you lied to everybody. I've decided you're a scoundrel.
- **Trust:** *(Pip present)* *(Pip bows; Noémie curtsies; neither has done either before; both are furious)*
- **Arc:** `ch6_stiltwater`: her family's house is next to the burning boathouse. Epilogue: Pip's letters from Second Thoughts are addressed to her.

**179. Old Marcel Cormier** (`chr_marcel`) · keeper of the Stiltwater boathouse · voice: grumbles at boats, sings to them · first: ch6_stiltwater
*Keeps the village's boats in a big shed on stilts, the one that burns.*
- **Greeting:** Don't touch the pirogues. They're asleep.
- **High honor:** You came back for the boathouse. For the boats. Nobody comes back for the boats.
- **Low honor:** If anything happens to my boats, I'll know whose fault.
- **Arc:** `ch6_stiltwater`: the burning boathouse holds Dee and Pip (main choice); Marcel is inside too, refusing to leave the boats, and is the last one out regardless of order.

**180. Widow Apolline Vidrine** (`chr_apolline`) · keeps chickens on a raft · voice: talks to the hens, answers for them · first: ch6_stiltwater
*Her chickens live on a raft tied under her house and have survived two floods and a fire.*
- **Greeting:** Say hello, girls. *(hen noise)* They say hello. They say you're thin.
- **High honor:** Eggs, for your camp. The girls insisted. The girls are very political.
- **Low honor:** The girls don't like you. The girls are very good judges.
- **Trust:** *(Dee present)* *(Dee and Apolline negotiate eggs for stew for twenty minutes. Dee wins. Apolline is thrilled.)*

**181. Télesphore Romero** (`chr_telesphore`) · lookout drummer of Stiltwater · voice: speaks in rhythms · first: ch6_stiltwater
*Drums from the highest stilt house: three beats for a boat, five for a stranger, a roll for gators.*
- **Greeting:** *(three beats)* That was you. You're a boat. *(a roll)* That was a gator. Not you.
- **High honor:** I've made a beat for you. *(a long soft one)* It means "friend coming back".
- **Low honor:** *(five beats, then five again)* Stranger. Stranger. Everybody hide your coffee.
- **Arc:** `ch6_stiltwater`: his drumming is the siege's audio warning system (which channel the Ironside boats come from).

**182. Grand-mère Ursule Daigle** (`chr_ursule`) · healer of Stiltwater · voice: brief, certain, smells of camphor · first: ch6_stiltwater
*Cures fevers with tea, bad tempers with chores, and has never lost an argument.*
- **Greeting:** Sit. Tongue. *(looks)* You've been lying. It's on the tongue.
- **High honor:** You're healing, inside. I can see it. It takes longer than a bullet hole. Keep going.
- **Low honor:** I've got a tea for men like you. It doesn't help. It just tastes like the truth.

**183. Fabien Marcotte** (`chr_fabien`) · smuggler, Bottomfeeder sympathiser · voice: easy, sly, knows every channel's price · first: ch6_bottomfeeders
*Runs coffee, tobacco and occasionally people through channels the H.T. surveyors drowned in.*
- **Greeting:** Need something moved? Coffee, crates, cousins? I move everything. Everything moves.
- **High honor:** For you, the cousin rate. You've got cousins, I hear. Big rich ones. Doesn't matter. Cousin rate.
- **Low honor:** For you, the stranger rate. It's very high. It's high on purpose.
- **Arc:** `ch6_bottomfeeders`: messenger between Ophelia and Cash. `ch6_stiltwater`: high honor, he warns the gang an hour early (Ironside asked him for a pilot and he refused).

**184. Aristide Bourque** (`chr_aristide`) · stilt-house carpenter · voice: hammers between sentences · first: ch6_stiltwater
*Builds houses on legs and swears he can hear a stilt complain before it breaks.*
- **Greeting:** *(hammer)* Don't lean there. *(hammer)* That one's thinking about it.
- **High honor:** After the fire, you held beams with me for two days. You hold a beam like you never held one before. You hold it like it matters, though.
- **Low honor:** I'll build you a house. On three legs.
- **Arc:** Epilogue: Stiltwater rebuilt by Aristide; in high-honor endings the H.T. paid for the timber and he still billed it twice "for the trouble".

**185. Ozéa Trahan** (`chr_ozea`) · young mother, fisherman's wife · voice: brisk, protective, funny under strain · first: ch6_stiltwater
*Is raising three children and a fishing business on a stilt house and does not have time for outlaws.*
- **Greeting:** Mind the baby. Mind the other baby. Mind the third one, he bites.
- **High honor:** You carried two of mine across the bridge while it burned. I've decided you're their godfather. You don't get a say.
- **Low honor:** Keep your fights off my porch. I've three children and one porch.

**186. Josette Ardoin** (`chr_josette`) · trader, poles a canoe of goods between Stiltwater and the Landing · voice: quick, bartering, everything's a deal · first: open world
*Paddles a store in a canoe: thread, salt, coffee, cartridges, news.*
- **Greeting:** Salt, thread, coffee, cartridges, gossip. Gossip's cheapest.
- **High honor:** You traded fair and carried my canoe over the shallows. You get the good coffee. I keep it under the salt.
- **Low honor:** Prices doubled. The coffee's mostly chicory. For you, it's all chicory.

### Barely Above
A village on an old shell ridge, two feet above the high-water mark in a dry year. Marsh cattle, lime
kilns, a dance hall on stilts. Town-line sign: *"Dry, mostly."*

**187. Mayor Hilaire Gaudet** (`chr_hilaire`) · mayor of Barely Above · voice: civic pride, measured in inches · first: open world
*Measures the town's elevation every morning and announces it from the hall steps.*
- **Greeting:** Twenty-three inches above the water this morning! A record! Welcome to Barely Above!
- **High honor:** You pulled the Sonnier boy's calf out of the mud. I'm declaring you an honorary citizen. It's a very small honour. We're a very small town. Twenty-three inches.
- **Low honor:** Our town's above the water and above your sort. Barely. But above.

**188. Prosper Naquin** (`chr_prosper_naquin`) · burns oyster shell for lime · voice: dusty, cheerful, cough punctuates every sentence · first: open world
*Burns shells into lime for every whitewashed wall on the bayou and is entirely white himself.*
- **Greeting:** Don't mind the dust. I'm mostly dust now. *(cough)* Lime?
- **High honor:** For you, a sack free. Whitewash your camp. It'll look like somebody cares.
- **Low honor:** For you, the sack with the ash in it.

**189. Mr. Telford Rusk** (`chr_telford`) · schoolmaster of a floating school (a barge) · voice: pedantic, kind, seasick · first: open world
*Teaches arithmetic on a barge that moves between three villages and has never once been on land for a full week.*
- **Greeting:** Class is in session. The class is the barge. Mind the gunwale.
- **High honor:** You helped with long division. You were dreadful at it. Dreadful. But very patient with the children who were also dreadful.
- **Low honor:** I'm using you as an example in the lesson on consequences.
- **Cover:** *(gang present before the reveal, open world)* Ah, you've had Latin! Proper Latin! *(Cover -5)*

**190. Benoni Sonnier** (`chr_benoni`) · drover of marsh cattle · voice: shouts at cattle, whispers to people · first: open world
*Drives half-wild marsh cattle across channels and loses one a week to mud or gators.*
- **Greeting:** *(whisper)* Afternoon. *(roaring)* HUP! HUP, YOU BIG FOOL!
- **High honor:** You swam the channel to turn the lead cow. You don't swim like a cattleman. You swim like a gentleman at a lake. Still turned her, though.
- **Low honor:** Keep your horse away from my cattle. They're wild enough without your kind of company.

**191. Miss Aimée Dupuis** (`chr_aimee`) · runs the Saturday dance hall on stilts · voice: bright, quick, orders the room · first: open world
*Runs the only dance hall in three parishes and enforces one rule: everybody dances.*
- **Greeting:** Dance or leave. Those are the choices. Most people dance.
- **High honor:** You asked the wallflowers first. All of them. Every song. You know how rare that is?
- **Low honor:** You're dancing with the mop. The mop's very forgiving.
- **Cover:** *(gang present before the reveal, open world)* `[HABIT CHECK: leads a proper waltz / stomps | -2]` Aimée: "Where'd a swamp rat learn a ballroom turn?"

**192. Mr. Linus Pettibone** (`chr_linus_pettibone`) · hermit naturalist, paints birds · voice: whispers so as not to scare the herons · first: open world
*Has painted every bird in the bayou, life size, and is working up to the pelican.*
- **Greeting:** *(whisper)* Don't move. There's a heron behind you. He's posing.
- **High honor:** You sat still an hour for the egret. You'll be in the painting. Small. Next to the egret. The egret's the subject.
- **Low honor:** You've scared off the spoonbill. I'll never forgive you. He was nearly finished.

**193. Mr. Wilmot Spragg** (`chr_wilmot`) · travelling seller of Dr. Lucan Quell's tonics · voice: patter, unshakeable, slightly yodelling · first: open world
*Sells Dr. Quell's Remarkable Restorative and Vigour Tonic, and has been yodelling involuntarily since spring.*
- **Greeting:** Dr. Quell's Remarkable Restorative! Cures nothing! Makes your teeth whistle! Seventy-five cents! *(yodels)*
- **High honor:** You told that old lady not to buy it. You cost me a sale. *(quietly)* Thank you. She'd have whistled for a month.
- **Low honor:** For you, the Vigour Tonic, double strength. You'll yodel to the Courtesy.

**194. Captain Zélie Bourgeois** (`chr_zelie`) · pilot of the bayou mail boat · voice: shouts from the wheel, never stops the engine · first: ch6_crawdad_landing
*Delivers the mail to eleven villages on a tiny steam launch without ever fully stopping.*
- **Greeting:** Mail! *(throws a bundle)* Catch! *(already leaving)* Next week!
- **High honor:** I've got a letter for you, from the Landing. A lady's hand, from the city, angry. *(throws it)* She underlines!
- **Low honor:** No mail for you! *(throws it in the water anyway)* Oops!
- **Arc:** Carries Honoria's letters on from the Landing to wherever Cash is in the bayou (see Azeline Fruge).

**195. Dewitt Snell** (`chr_dewitt`) · bayou pilot who sells to Ironside · voice: nervous, greedy, overly friendly · first: ch6_stiltwater
*Knows the deep channels and will sell them to anyone, which this autumn means Ironside.*
- **Greeting:** Friend! You're new! You need a pilot! I know every channel. Every one. For a price. Not much. Some.
- **High honor:** *(sweating)* You've been kind to me. That's not fair. I'm going to feel bad now.
- **Low honor:** Coldwell pays better than you. Coldwell pays better than everybody.
- **Arc:** `ch6_stiltwater`: Virgil's sale of the hideout is useless without a pilot through the deep channels; Dewitt is that pilot, leading the Ironside launches. If found in the siege, Cash can spare him (honor +5; he guides the Bottomfeeders instead) or not.

### Low Expectations
A Spanish-moss and cypress logging camp at the edge of the deep swamp. Moss pickers, sawyers, mules
and a timber buyer from the H.T. Camp sign: *"You won't be disappointed."*

**196. Boss Hattie Vernon** (`chr_hattie_vernon`) · boss of the Low Expectations camp · voice: gravel and logic · first: open world
*Runs forty pickers and sawyers and keeps the camp's expectations low so nobody's ever let down.*
- **Greeting:** Welcome to Low Expectations. Don't expect anything. You'll be thrilled.
- **High honor:** You did a full day in the moss and didn't complain once. I expected nothing. You beat it. That's the camp record.
- **Low honor:** I expected trouble. You're it. Off the camp.

**197. Lafe Duhon** (`chr_lafe`) · moss picker and poet · voice: recites as he picks · first: open world
*Composes verse in the moss all day and has never written any of it down.*
- **Greeting:** "Grey moss hangs like an old man's beard, / And a stranger comes, as I'd half feared."
- **High honor:** "He came with nothing, worked till he bled, / Got forty cents, and went to bed." That's you. I'll remember it.
- **Low honor:** "A hat came by and a scoundrel under; / The moss looked on and didn't wonder."

**198. Clovis Theriot** (`chr_clovis`) · cypress sawyer · voice: huge laugh, small words · first: open world
*Fells cypress trees five hundred years old and apologises to each one first.*
- **Greeting:** Sorry, old tree. *(saws)* Hello, friend.
- **High honor:** You took the other end of the saw and didn't quit. My brother quits. You're my brother now.
- **Low honor:** Stand under that tree. No. A little to the left.

**199. Mrs. Bernadette Lanclos** (`chr_bernadette`) · camp cook at Low Expectations · voice: tyrant of the pot, rival in spirit to Dee · first: open world
*Makes one rice dish and claims it's a different one daily.*
- **Greeting:** Today it's jambalaya. Yesterday it was also jambalaya. Tomorrow, guess.
- **High honor:** You washed the pot. Nobody washes the pot. Here. The crust from the bottom. That's the best part. Nobody knows that.
- **Low honor:** Rice with no rice in it. For you.
- **Trust:** *(Dee present)* *(Dee and Bernadette taste each other's pot in silence.)* DEE: It's a different stew. BERNADETTE: It's the same rice. *(they nod, and that's all)*

**200. Shadrach Moody** (`chr_shadrach`) · mule skinner at the camp · voice: talks to mules like colleagues, to men like mules · first: open world
*His mules haul the cypress out of the swamp and he has more respect for them than for any man alive.*
- **Greeting:** Mind Deuteronomy's back end. Deuteronomy has opinions.
- **High honor:** Deuteronomy let you lead her. Deuteronomy doesn't let me lead her. What did you say to her?
- **Low honor:** Deuteronomy's going to kick you. I'm not going to stop her.

**201. Wiley Tauzin** (`chr_wiley`) · youngest logger at the camp, 16 · voice: eager, foolhardy · first: open world
*Wants to be a famous outlaw and is practising by stealing Mrs. Lanclos's rice.*
- **Greeting:** You're HIM, aren't you? Cash Calloway? I'm gonna be just like you.
- **High honor:** You told me to stay here and learn a trade. Nobody's ever told me to stay anywhere. I'll stay. For now.
- **Low honor:** You robbed the camp's payroll box. That's just mean. I'm not gonna be like you. I'm gonna be like the other one. Whoever that is.

**202. Brother Enoch Fusilier** (`chr_enoch_fusilier`) · lay preacher of the logging camp · voice: thunderous, preaches to the stumps · first: open world
*Preaches every Sunday from a cypress stump to forty loggers and the occasional heron.*
- **Greeting:** Brother! Repent! Or at least sit down. The stump's free.
- **High honor:** I saw you give your share to the Theriot widow. I'm going to preach about it. I'll change the names. I'll make you a fisherman. It'll be very biblical.
- **Low honor:** I'm preaching about you. You'll be the serpent. I've got a good voice for the serpent.

**203. Mr. Sherwood Gant** (`chr_sherwood`) · H.T. timber buyer · voice: oily, calculating, measures trees in dollars · first: open world
*Buys the camp's cypress at an H.T. price and sells it on at a Grand Terminus one.*
- **Greeting:** Five hundred years of growth, sir, and it comes to four dollars a board. Isn't the market wonderful?
- **High honor:** You're bad for business. You keep telling the loggers what the city pays.
- **Low honor:** If you're looking for work, Ironside pays for pickets at the river landing. They're not particular.
- **Trust:** *(after the reveal)* Mr. Harrowgate! I buy for your company, sir. Shall I keep buying? *(If Cash tells him to pay the city price: honor +5; Lafe composes a verse about it.)*

### The Bottomfeeders' Raft
Ophelia Gristle's floating camp: six lashed flatboats, a card table under a tarpaulin, a punt gun bolted
to the bow, and the most dangerous people on the water. They are rivals in `ch6_bottomfeeders` and
allies in `ch6_stiltwater` if Cash played fair.

**204. Tallulah Rabalais** (`chr_tallulah_rabalais`) · first mate of the Bottomfeeders · voice: rumbling, few words, all final · first: ch6_bottomfeeders
*Ophelia's right hand, the size of a door, and the only person on the raft who can out-stare a gator.*
- **Greeting:** Ophelia's busy. Sit. Don't touch the cards.
- **High honor:** You played her honest and lost. Ophelia's never respected anybody who won.
- **Low honor:** You cheated. She knows. I know. The gator knows.
- **Arc:** `ch6_stiltwater`: if the Bottomfeeders come, Tallulah leads the boats in; she poles the flatboat with one arm and fires the punt gun with the other.

**205. Dewey Lirette** (`chr_dewey`) · apprentice card dealer on the raft · voice: nervous, practising tells out loud · first: ch6_bottomfeeders
*Ophelia is teaching him to read rich men, and he is studying Cash like a textbook.*
- **Greeting:** Don't mind me. I'm practising. *(stares)* You touched your collar. That's tell number four.
- **High honor:** You let me watch you play her. I learned more in an hour than in a year. Nine tells. You've got nine. I found eleven.
- **Low honor:** Tell number twelve: you're a bad man. That's not a card tell. That's just a tell.

**206. Gonzague "Boom" Toups** (`chr_boom`) · the Bottomfeeders' punt-gunner · voice: deaf and delighted · first: ch6_bottomfeeders
*Fires a ten-foot punt gun meant for ducks at Ironside launches, and calls it "duck season".*
- **Greeting:** WHAT? OH. HELLO. IT'S DUCK SEASON.
- **High honor:** YOU'RE ALL RIGHT. YOU KEEP YOUR HEAD DOWN WHEN I SHOOT. SMART.
- **Low honor:** I'M POINTING THIS AT A DUCK. YOU'RE STANDING IN FRONT OF THE DUCK.
- **Trust:** *(Goldie present)* *(Goldie and Boom shout about black powder grain sizes.)* GOLDIE: "HE SAYS I'M A DUCK." BOOM: "IT'S A COMPLIMENT."

**207. Tante Céleste Bijeaux** (`chr_celeste`) · navigator of the Bottomfeeders · voice: old, calm, knows the water in the dark · first: ch6_bottomfeeders
*Has steered the raft through every channel in the bayou by night for thirty years, by the smell of the water.*
- **Greeting:** Sit down in the boat. Standing up's for people who want to swim.
- **High honor:** The water likes you. It's carried you around all season and hasn't tipped you once. That means something out here.
- **Low honor:** The water doesn't like you. Neither do I. I've known the water longer.
- **Arc:** `ch6_the_prosperity`: pilots Cash to the riverboat's blind side. `ch7_the_big_city`: steers the flatboat into the Grand Terminus canals.

**208. Raphaël "Fish" Faucheux** (`chr_fish`) · swimmer and scout of the Bottomfeeders · voice: dripping, quick, always just surfaced · first: ch6_bottomfeeders
*Swims under Ironside launches to cut their rudder lines and comes up talking.*
- **Greeting:** *(surfacing)* Hello. Three launches downstream. One's got a broken rudder now. You're welcome.
- **High honor:** You jumped in after me when the gator came. You swim like a duke at a lake. Still. You jumped.
- **Low honor:** If you fall in, I'm not coming. I'm very busy underwater.
- **Arc:** `ch6_stiltwater`: cuts the lead launch's rudder if the Bottomfeeders join.

**209. Marceline Picou** (`chr_marceline`) · cook of the raft · voice: stirs a gumbo the size of a bathtub; considers it alive · first: ch6_bottomfeeders
*Has kept the same gumbo going for eleven years, adding to it daily.*
- **Greeting:** Gumbo. It's eleven years old. Respect it.
- **High honor:** For you, from the bottom. That's where the years are.
- **Low honor:** For you, from the top. That's this morning's.
- **Trust:** *(Dee present)* *(Dee tastes the eleven-year gumbo. Long silence. Dee: "...It's a different stew." Marceline: "No. It's the same one. For eleven years." Dee sits down, shaken.)*

### The Back Channels
The deep swamp between the villages: the flooded cemetery, the Marshal's crossing, the wreck of the
paddle steamer *Bountiful*, the Sulking Cypress chapel, and the open water where the *Prosperity* steams.

**210. Sexton Fulgence Bordelon** (`chr_fulgence`) · sexton of the flooded cemetery · voice: unbothered, buries in boats · first: ch6_rain_check
*Keeps a cemetery that has been underwater since 1882 and still tends it, by pirogue.*
- **Greeting:** Mind the stones. They're under there. They're still under there. People forget that.
- **High honor:** You and the tall woman were shooting bottles off my angels. You didn't hit a single angel. Good shooting. Bad sense. Good shooting.
- **Low honor:** If you hit an angel, I'll bury you next to it.
- **Arc:** `ch6_rain_check`: provides the bottles, unasked, from a crate of them he keeps "for people who need to shoot something and talk". Afterwards, to Cash alone: "She'll be back." (played straight).

**211. Old Narcisse Bergeron** (`chr_narcisse`) · ferryman at the bayou crossing · voice: pulls the rope, hums, says one thing per crossing · first: ch6_bligh
*Has pulled the rope ferry at the crossing for fifty years and says exactly one thing per trip.*
- **Greeting:** *(halfway across)* Water's high.
- **High honor:** *(halfway across)* The Marshal said you'd come. She said you'd come unarmed. She bet me a dollar you wouldn't. *(he pockets a dollar)*
- **Low honor:** *(halfway across)* The Marshal's camp is on the far bank. I'm going to let you off on the near one.
- **Arc:** `ch6_bligh`: carries Cash to the Marshal's camp. If Cash walks in unarmed, Narcisse is holding his gun belt when he comes back: "Didn't think you'd want it wet."

**212. Madame Léontine Rabeaux** (`chr_leontine`) · salvage picker, lives beside the wreck of the *Bountiful* · voice: hoarse, mistrustful, sharp · first: ch6_settling_accounts
*Has lived off the half-sunk paddle steamer for nine years and knows who else is hiding in it.*
- **Greeting:** This wreck is mine. Every brass screw. If you're after screws, leave.
- **High honor:** There's a man in the purser's cabin counting money. Very nervous. Counts in fours. Go careful; he's got a gun and no idea how it works.
- **Low honor:** If you want the nervous man, find him yourself. I'm not in the business of helping men like you hurt men like him.
- **Arc:** `ch6_settling_accounts`: high honor, she tells Hen and Cash which deck Virgil is on (shorter gunfight).

**213. Orrin Teal** (`chr_orrin_teal`) · posse rider in Marshal Bligh's task force · voice: tired, decent, carries the Marshal's ledger when Gage is elsewhere · first: ch6_bligh
*Has ridden with Bligh for four years and stopped asking who pays the posse's wages, until now.*
- **Greeting:** State your business. If it's surrender, the Marshal's going to read you the whole list first.
- **High honor:** You walked in unarmed. I've seen men do that to die. Never to talk. *(he lowers his rifle)*
- **Low honor:** I'm going to cover you every step to her tent. Not personal. You're the list.
- **Arc:** `ch6_bligh`: escorts Cash in. `ch7_the_courthouse`: if Bligh switched sides, Orrin is in the gallery, and blocks the Ironside men at the door.

**214. Sister Marie-Ange Vautrin** (`chr_marieange`) · hermit nun of the Sulking Cypress chapel · voice: serene, wry, a little deaf · first: open world
*Keeps a tiny chapel in the hollow of a dead cypress and receives confessions from anyone who finds it.*
- **Greeting:** Come in, child. Mind your head. Mind your soul. Mostly the head, the ceiling's low.
- **High honor:** You confess like a man who's already started making it right. That's the best kind. I'll keep it short. *(she does not keep it short)*
- **Low honor:** Your confession will take a long time, child. Sit down. Bring a cushion.
- **Trust:** *(after the reveal)* You told a whole gang the truth. In one go. *(beat)* Most people take a lifetime and do it in this chair. You're very efficient. Your family's influence, perhaps.

**215. Old Euclide Dartez** (`chr_euclide`) · muskrat trapper · voice: whispery, superstitious about everything · first: open world
*Believes every bad thing in the bayou is caused by someone whistling, and has banned whistling within a mile of his traps.*
- **Greeting:** Don't whistle. Especially not that waltz. I heard you whistling that waltz.
- **High honor:** You stopped whistling the moment I asked. Polite. You'll have luck now. Some.
- **Low honor:** You whistled. Whatever happens next, it's your fault.

**216. Tobin Crake** (`chr_tobin_crake`) · Ironside launch pilot · voice: blunt, sick of the swamp · first: ch6_bottomfeeders
*Steers the lead Ironside patrol launch and hates every channel, mosquito and order he's been given.*
- **Greeting:** *(over the rail)* Move your skiff. Ironside business.
- **High honor:** *(after being disarmed and spared)* You could've put me in the water with the gators. Coldwell would have. *(beat)* There are three more launches at the north fork. I didn't say that.
- **Low honor:** I'll run you down, rich boy. Nobody'll find the pieces in this soup.
- **Arc:** `ch6_bottomfeeders`: commands the patrol boats in the fight. If spared (honor +5), he resigns before `ch6_stiltwater` and the north-fork launches never arrive (one fewer wave).

**217. Percy Lomas** (`chr_percy`) · card-salon steward aboard the *Prosperity* · voice: gliding, discreet, two decades of carrying trays past secrets · first: ch6_the_prosperity
*Has served the H.T.'s riverboat salon for twenty years, and served Cornelius his first lemonade aboard it, aged seven.*
- **Greeting:** *(to a disguised Cash)* Champagne, sir? *(beat)* ...Lemonade, sir? As before?
- **High honor:** The Acting Chairman is in the private salon with a nervous gentleman who counts in fours. If sir needs to listen, the dumbwaiter carries sound beautifully. I have always thought so.
- **Low honor:** I'm obliged to tell the Ironside men there's a stowaway, sir. I'll take my time walking there. I'm an old man.
- **Arc:** `ch6_the_prosperity`: the high-honor route through the boiler deck dumbwaiter is his. Epilogue: in Cousin and People's Line, the *Prosperity* is sold and Percy runs her as a pleasure boat, and still serves lemonade to anyone who looks seven.

**218. Miss Lorelei Hatch** (`chr_lorelei`) · calliope player aboard the *Prosperity* · voice: speaks loudly from long exposure to calliopes · first: ch6_the_prosperity
*Plays the steam calliope on the top deck, which is loud enough to cover anything happening on any other deck.*
- **Greeting:** I CAN'T HEAR YOU. NOBODY CAN HEAR ANYTHING. THAT'S THE CALLIOPE.
- **High honor:** IF YOU NEED IT LOUDER, I CAN DO IT LOUDER. I'VE NEVER BEEN ASKED. PLEASE ASK.
- **Low honor:** I'M GOING TO STOP PLAYING AND EVERYONE WILL HEAR WHATEVER YOU'RE DOING.
- **Arc:** `ch6_the_prosperity`: high honor, she plays the loudest piece she knows as Cash crosses the paddle wheel, covering the escape.

**219. Zénon Patin** (`chr_zenon`) · pirogue racer, undefeated on the bayou · voice: boastful, generous in defeat, which has never happened · first: open world
*Has won the Landing's pirogue race nine years running and is looking for anyone to make it close.*
- **Greeting:** You pole? Race me. To the dead cypress and back. Loser buys the gumbo.
- **High honor:** You lost by a length and didn't cheat. That's the closest anybody's come. Same time next week?
- **Low honor:** You tried to ram me. You still lost. That's the worst way to lose.

**220. Valéry Courville** (`chr_valery`) · accordion player at the Gator's Patience · voice: squeezes a phrase between every sentence · first: ch6_crawdad_landing
*Owns the only accordion on the bayou, bought off a riverboat, and plays it as if it might be taken back.*
- **Greeting:** *(wheeze)* Evening. *(wheeze)* Request? *(wheeze)* I know four.
- **High honor:** You danced with Widow Breaux. She hasn't danced since her husband. I played the slow one twice so it'd last.
- **Low honor:** *(plays one long, sour chord at him and holds it)*
- **Trust:** *(Amos and Absalom present)* A fiddle and a harmonica! *(the three of them play; the twins stop arguing for one whole song; Trust +1)*
---

## THE SCORCH

The southwest: red mesas, white salt flats, canyons that swallow sound, and heat that makes honest men
talk slower. Chapter 5 happens here and ends with the reveal, so Scorch townsfolk carry the game's
heaviest Cover traffic: Last Resort was built as a resort for exactly the kind of people Cash grew up
with, and the few who still come know a gentleman when they see one sit down in a bath.

### Last Resort
The failed spa town and Chapter 5 hub: the Grand Thermal Spa (two hundred rooms, two guests), the
steam tunnels under Main Street, the Harrowgate Savings & Trust branch next door, a telegraph office, the
Last Drop saloon, and a main street wide enough for a duel and long enough for the undertaker to watch
from his porch. Town-line sign: *"You've tried everything else."*

**221. Thelwell Gorringe** (`chr_thelwell`) · head bath attendant, Grand Thermal Spa · voice: hushed, devoted, thrilled by a guest who complains correctly · first: ch5_taking_the_waters
*Has run the baths for nineteen years and had three guests in the last four, and would die for any of them.*
- **Greeting:** Welcome to the Grand Thermal, sir. The waters are restorative. Recently restored. Please stay.
- **High honor:** You tipped the boy who carries the towels. He's never been tipped. He's gone to lie down.
- **Low honor:** The waters will be the temperature they are, sir. Like the truth.
- **Cover:** *(ch5_taking_the_waters, Pratt present)* "It's a degree too warm, sir? Not for you? For the principle of the thing?" *(he weeps with joy)* At LAST. A GENTLEMAN. *(Habit Check fails count: -2 each)*
- **Arc:** `ch5_taking_the_waters`: the attendant in the canon joke; becomes the spa's inside man and shows the steam-tunnel door "for sir's convenience". `ch5_one_last_job`: holds the tunnel door; when Ironside floods the tunnels he shouts the valve numbers to Cash through the fog. Epilogue: the spa is full in People's Line and Chairman (high honor) endings; he finally has to turn people away and can't bring himself to.

**222. Mrs. Undine Kroll** (`chr_undine`) · masseuse at the Grand Thermal · voice: few words, enormous hands · first: ch5_taking_the_waters
*Can tell a man's life from his back and is never wrong.*
- **Greeting:** Lie down. Face down. I'll find out everything.
- **High honor:** Your back is honest. Your shoulders carry other people's things. It's a good back. A tired back.
- **Low honor:** Your back is a liar's back. All knots. I'll be firm.
- **Cover:** *(Pratt present)* `[HABIT CHECK: relaxes completely, says "Mm, lower, and the left a touch" / tenses like a man who's never had a massage | -2]` Undine, to Pratt: "This one's been massaged. Many times. Since a baby."

**223. Dr. Hesketh Lyle** (`chr_hesketh_lyle`) · resident physician of the Grand Thermal · voice: prescribes waters for everything · first: ch5_taking_the_waters
*Prescribes the spa's sulphur water for gout, grief, debt and gunshot wounds.*
- **Greeting:** Three glasses before breakfast. Two before luncheon. One before any decision you'll regret.
- **High honor:** You don't need the waters. You need to tell somebody something. That's not my department. Have a glass anyway.
- **Low honor:** For you, seven glasses. It won't help. It'll keep you busy.
- **Cover:** *(Pratt present)* You've taken the waters before, sir! At Baden, I'd guess, from the way you hold the glass. *(Cover -5; Pratt: "Baden? Where's Baden?" Cash: "It's a… dog.")*

**224. Oswald Treen** (`chr_oswald`) · desk clerk of the Grand Thermal hotel · voice: radiant, overeager, rings the bell for no reason · first: ch5_taking_the_waters
*Has two hundred rooms and two guests and treats every arrival as a coronation.*
- **Greeting:** *(ding ding ding)* WELCOME. Welcome! Any room! All the rooms! Have two!
- **High honor:** I've given you the Bridal Suite. You're not married. It's the nicest one. You deserve the nicest one.
- **Low honor:** Room 4. It's next to the boiler. It's where we put people we're afraid of.
- **Cover:** *(Pratt present)* `[HABIT CHECK: signs the register with a flourish "C. P. H—" / scrawls an X | -5]` Oswald: "Beautiful hand, sir! Is that a P?"

**225. Cyrus Ware** (`chr_cyrus_ware`) · bellboy of the Grand Thermal, 15 · voice: sprints, salutes, reports · first: ch5_nanny
*The only bellboy left, who runs every staircase in the hotel forty times a day for nobody's luggage.*
- **Greeting:** Bags, sir? No bags? I'll carry your hat. Please let me carry your hat.
- **High honor:** I know every shortcut in this hotel. Every one. If you ever need to get from the roof to the laundry fast, ask me.
- **Low honor:** I'm telling the old lady which staircase you took.
- **Arc:** `ch5_nanny`: high honor, Cyrus shows the servants' stair, which Nanny Oakes is already on. "She was there before me, sir. She's always there before me."

**226. Mrs. Dagmar Hult** (`chr_dagmar`) · head laundress of the Grand Thermal · voice: steam, starch, no surprises left · first: ch5_nanny
*Catches whatever comes down the laundry chute, and things come down the laundry chute.*
- **Greeting:** Mind the mangle. Mind the copper. Mind the chute.
- **High honor:** You came down the chute and folded the sheets you landed in. Nobody folds. Go out the back. The old lady's at the front.
- **Low honor:** Another one down the chute. Third this month. I'm charging for the sheet.
- **Arc:** `ch5_nanny`: catches Cash at the bottom of the laundry chute escape. If Plunketted instead, Mr. Pomfrey later says he has "a letter of complaint from a laundress".

**227. Miss Jemima Starling** (`chr_jemima`) · teller at the Last Resort branch of the Harrowgate Savings & Trust · voice: prim, frightened, tremendously brave once · first: ch5_taking_the_waters
*Has worked the counter of an empty bank for six years and dusts a locked inner door she's never been allowed to open.*
- **Greeting:** Deposit? Withdrawal? Robbery? We haven't had one. We're due.
- **High honor:** You're the gentleman from the spa. You asked my name. Nobody asks. It's Jemima. You can rob us if you like. I'll stand where you tell me.
- **Low honor:** If you rob us, I'll scream. I've been practising. I've been practising for six years.
- **Cover:** *(Pratt present, `ch5_taking_the_waters`)* You stand like the manager stands when the inspector comes. Like you're the inspector. *(Cover -2)*
- **Arc:** `ch5_one_last_job`: a hostage at the counter. High honor, she shows Goldie the vault's weak hinge. When the inner door opens on the C.P.H. IV room she looks at the portrait, looks at Cash, and says, very quietly, "Oh." She is the first person to say anything.

**228. Linwood Gale** (`chr_linwood`) · night guard at the Savings & Trust branch · voice: shouts because he's deaf in one ear · first: ch5_one_last_job
*Hears everything on his left and nothing on his right, and patrols in a circle to compensate.*
- **Greeting:** WHAT? *(turns)* OH. EVENING.
- **High honor:** YOU'RE ALL RIGHT. YOU TALK TO MY GOOD SIDE.
- **Low honor:** STAND ON MY LEFT WHERE I CAN HEAR YOU BREATHE.
- **Arc:** `ch5_one_last_job`: a stealth puzzle (approach on his right). Pip's Cover-hazard bark if he's present: "Cash always stands on the left of a lady and the right of a deaf man. It's manners!"

**229. Orlando Vetch** (`chr_orlando`) · telegraph operator, Last Resort · voice: precise, dry, sends what he's paid to and remembers it · first: ch5_dynamite_run
*Sends every wire out of Last Resort, and this spring sent one he'd rather not have.*
- **Greeting:** Ten cents a word. Stop is free. Most people overuse stop.
- **High honor:** The nervous man who came in from the quarry. He sent a wire to Grand Terminus, to an office I'd rather not name. I'm not allowed to tell you. I'm telling you the office was very large.
- **Low honor:** I don't discuss customers' wires. Not with outlaws, and not with anybody who hasn't paid ten cents a word.
- **Cover:** *(open world, gang present)* A wire for you, sir: "MASTER CORNELIUS. SIT UP. MOTHER." Shall I read it again? *(Cover -10; Blame: "For the sleepy one.")*
- **Arc:** `ch5_dynamite_run`: if Hen or Corny tails Virgil, they see him in Orlando's office but cannot stop the wire (fixed). After `ch5_one_last_job`, Orlando gives the gang the copy he kept: "PLAN SOLD STOP SPA TUNNELS STOP SEND PAYMENT STOP". Its twin is in the Grand Terminus wire room (`chr_beulah`).

**230. Mrs. Lovisa Kidd** (`chr_lovisa`) · owner of the Last Drop saloon · voice: deadpan, watered-down, waters nothing · first: ch5_mild_peril
*Runs the last saloon in a town of last things and refuses to water the whiskey, because "people here have had enough taken from them".*
- **Greeting:** Whiskey's honest. Beer's warm. Piano's broken. Welcome to the Last Drop.
- **High honor:** Your Captain paid the whole gang's tab in coins out of a coffee can. Counted every one. You lot look after each other. Sit. First's on me.
- **Low honor:** Pay up front. Everybody who comes to Last Resort is running out of something. You look like you're running out of luck.
- **Cover:** *(gang present)* `[HABIT CHECK: holds the tin cup like porcelain / like a tin cup | -2]` Lovisa: "You hold that like it's a teacup at a christening."
- **Trust:** *(after `ch5_the_long_ride`, if Cash returns to town alone)* They came in without you last night. Nobody said your name. Nobody had to. *(she pours one glass and leaves the bottle)*

**231. Quintus Fell** (`chr_quintus_fell`) · undertaker of Last Resort · voice: courteous, professional, measures everyone for a coffin "to keep his hand in" · first: ch5_high_noon_ish
*Has had very little business since the spa failed and watches every duel from his porch with a tape measure.*
- **Greeting:** Hold still. Six foot one, broad in the shoulder. Pine, I think. Pine suits you.
- **High honor:** For you, the bigger box. Honorary. Room to stretch. You've earned a comfortable afterlife.
- **Low honor:** Six foot one. Short drop. I'll keep the measurement handy.
- **Cover:** *(gang present)* Oak, I think, for you. Lined. You've the look of a man whose family buys oak. *(Cover -2)*
- **Arc:** `ch5_high_noon_ish`: measures both Cash and Delroy Parch before the duel. If Cash disarms Delroy, Quintus sighs, puts away the tape, and says "Another time, then," with real fondness.

**232. Rasmus Thorley** (`chr_rasmus`) · bottler of Last Resort Restorative Water · voice: salesman's optimism over a smell of eggs · first: ch5_mild_peril
*Bottles the spa's sulphur water and sells it as a cure, though he has never managed to drink a full glass himself.*
- **Greeting:** Last Resort Restorative Water! Ten cents a bottle! Tastes of eggs! The eggs are good for you!
- **High honor:** Here, a crate for your camp. Free. Don't drink it. Wash the horses in it. They'll shine.
- **Low honor:** Twenty cents. The ten extra is for the smell of your manners.
- **Cover:** *(gang present, Biscuit present)* *(if Cash washes Biscuit in it, she shines like a coin)* Cover -2, and Rasmus wants her for an advertisement.

**233. Mayor Fitzhugh Oddie** (`chr_fitzhugh`) · mayor of Last Resort · voice: brochure prose, spoken aloud, desperate · first: ch5_mild_peril
*Hands every visitor a brochure about the town's "Imminent Revival", printed in 1886.*
- **Greeting:** Welcome to Last Resort! Restorative waters! A temperate climate! *(it is 41 degrees)* A temperate climate, for here!
- **High honor:** You're the first visitors in years who haven't asked why the hotel's empty. You're tactful. We need tactful people. Would you like to buy a house? Any house?
- **Low honor:** We had outlaws once before. They robbed the bank. There was nothing in it. They left a note of apology. You look less apologetic.
- **Arc:** After `ch5_one_last_job`, the brochure is reprinted: "Site of the Famous Robbery! See the Vault! See the Steam! Take the Waters Where the Heir Took Them!" (see joke_news 15).

**234. Rowan Tuck** (`chr_rowan`) · livery keeper of Last Resort · voice: worried about heat, horses first · first: ch5_mild_peril
*Puts straw hats on the horses in his care and has a theory that horses get sunstroke "of the spirit".*
- **Greeting:** Your horse needs a hat. They all need hats. Nobody listens.
- **High honor:** Your mare's in the shade, watered, and wearing the best hat I've got. She doesn't like it. She'll thank me.
- **Low honor:** I'll stable your horse. You can stand in the sun.
- **Cover:** *(gang present)* That mare's never stood in a stall with a dirt floor in her life. Look how she's looking at it. *(Cover -2; Hob: "She's got standards, friend.")*

**235. Pius Garrow** (`chr_pius`) · barber and dentist of Last Resort · voice: chatty, two trades, both at once · first: ch5_mild_peril
*Cuts hair and pulls teeth from the same chair, sometimes in the same appointment.*
- **Greeting:** Haircut or tooth? Or both? Both's cheaper.
- **High honor:** Your teeth are perfect. Perfect. Who did your teeth? Nobody out here has teeth like that.
- **Low honor:** I'll do your haircut. I'll do it the way the Marshal would want.
- **Cover:** *(gang present)* Never seen teeth this good on a cowboy. Gold filling, back left, Grand Terminus work. A good dentist. A *good* one. *(Cover -5; Hob, from the door: "I said that about his horse.")*

**236. Whitfield Dobbs** (`chr_whitfield`) · self-appointed Master of Ceremonies for duels in Last Resort · voice: officious, thrilled, holds a rulebook · first: ch5_high_noon_ish
*Has written a rulebook for duels in a town that has had two, and is overjoyed that someone finally wants to follow it.*
- **Greeting:** Are you here for a duel? We have a very fine main street for it. I have a rulebook.
- **High honor:** You asked for seconds, cards, a chosen ground and a surgeon in attendance. Sir. Sir. I've waited my whole life for you.
- **Low honor:** Rule nine: no shooting before the count. You look like a man who'd read rule nine as a suggestion.
- **Cover:** *(ch5_high_noon_ish)* `[HABIT CHECK: proposes the exchange of cards and a surgeon, by the Code / "Let's just shoot" | -5]` Whitfield: "THE CODE! HE KNOWS THE CODE!"
- **Arc:** `ch5_high_noon_ish`: officiates the duel; reads the Parch brothers their rights as duellists, which terrifies them.

**237. Ma Loretta Parch** (`chr_loretta`) · mother of Elroy and Delroy Parch · voice: says even less than Delroy · first: ch5_high_noon_ish
*Raised two stage robbers in a dugout on the salt flats and has said eleven words in their hearing in twenty years.*
- **Greeting:** *(nods)*
- **High honor:** *(after the duel, if Delroy is disarmed and alive)* Thank you. *(that is two of her words for the year; Elroy is stunned)*
- **Low honor:** *(after the duel, if Delroy is killed)* *(she looks at Cash for a long time and says nothing, and that is worse)*
- **Arc:** `ch5_high_noon_ish`: watches from the boardwalk. Played completely straight either way.

**238. Mrs. Lucasta Penrose** (`chr_lucasta`) · the spa's longest-standing guest (eleven years) · voice: society hostess with no society · first: ch5_taking_the_waters
*Came for a fortnight in 1882 to treat her nerves and has stayed because "nothing here makes me nervous; there's nothing here".*
- **Greeting:** A new face! At last! Do sit. Do you play whist? Do you play anything?
- **High honor:** You play whist like a gentleman and lose like one. I know your mother's partner's sister. I won't say a word. I'll think it very loudly.
- **Low honor:** You cheat at whist. Nobody cheats at whist. It's too dull to cheat at.
- **Cover:** *(Pratt present)* You're Honoria Harrowgate's boy. You have her eyebrows. Don't tell me I'm wrong; I'm never wrong about eyebrows. *(Cover -10; Half-truth: "I've been told I have a lot of people's eyebrows.")*
- **Arc:** `ch5_taking_the_waters`: the Cover threat Pratt and Cash must manage while casing the bank. `ch5_one_last_job`: hides under a palm-court table through the steam fight and later writes to Honoria: "Saw Cornelius. Robbing the bank. Lovely posture."

**239. Miss Hester Penrose** (`chr_hester_penrose`) · Lucasta's niece and paid companion · voice: crushingly bored, then not · first: ch5_taking_the_waters
*Has been her aunt's companion in an empty spa for three years and would give anything for something to happen.*
- **Greeting:** Please be interesting. Please. Anything. A card trick.
- **High honor:** You're casing the bank, aren't you. *(beat)* Can I help? I'll do anything. I'll faint on cue. I'm very good at fainting. I practise.
- **Low honor:** You're the most interesting thing that's happened in three years and you're horrible. That's so like this place.
- **Arc:** `ch5_one_last_job`: high honor, she faints on cue in the lobby to draw the first Ironside men out of position. Epilogue: has joined the Velvet Hand.

**240. Signor Ettore Bassi** (`chr_ettore`) · violinist, the Grand Thermal's palm-court orchestra (of one) · voice: plays to the empty room with total commitment · first: ch5_taking_the_waters
*Plays three sessions daily in the palm court to an audience of Mrs. Penrose and the ferns.*
- **Greeting:** *(still playing)* Requests are free. Nobody requests.
- **High honor:** You applauded. After the slow movement. Correctly. Nobody knows to wait. Who taught you to wait?
- **Low honor:** *(plays a funeral march as he passes)*
- **Cover:** *(Pratt or any gang member present)* He plays the Harrowgate Quadrille. `[HABIT CHECK: hums along / doesn't | -2]` Ettore: "You know it! Nobody knows it! It was written for a christening!"

**241. Alvah Hoskins** (`chr_alvah`) · general store keeper, Last Resort · voice: philosophical about overstock · first: ch5_mild_peril
*Ordered stock for a boom that never came and has four hundred parasols and nine boxes of cartridges.*
- **Greeting:** Parasol? I've four hundred. Cartridges, I've nine boxes, and they're going fast.
- **High honor:** For you, cartridges at cost and a parasol free. Everybody gets a parasol. It's policy now.
- **Low honor:** Cartridges are double for outlaws. Parasols are still free. I'm not a monster.
- **Cover:** *(gang present)* `[HABIT CHECK: opens a parasol over Lettie without thinking / doesn't | -2]` Lettie: "...Thank you?"

**242. Birdie Coates** (`chr_birdie_coates`) · sells "genuine spa mud" in jars, 10 · voice: fearless salesgirl · first: ch5_mild_peril
*Digs mud from behind the spa and sells it to the two guests as a beauty treatment.*
- **Greeting:** Genuine spa mud! Two cents! Rub it on your face! Rub it on your horse!
- **High honor:** You bought a jar for your horse! You're the best customer ever. I'll give you the good mud. From the front.
- **Low honor:** Ten cents for you. It's the same mud. It's angrier.
- **Cover:** *(gang present)* Your horse is all shiny underneath, mister! You need lots of my mud! *(she's right; buying three jars gives Cover +2 as "roughing it")*

**243. Señora Inés Carvajal** (`chr_ines`) · runs the fonda across from the spa · voice: proud, sharp, generous with the pot · first: ch5_mild_peril
*Cooks the only food in Last Resort anybody actually goes out of their way for, and knows it.*
- **Greeting:** Sit. Eat. The spa food is a crime. This is food.
- **High honor:** You came back three times and you told the spa clerk to send his guests here. My first new customers in a year. Sit. Today I cook for you.
- **Low honor:** You can eat. You can pay. You can't have the good chili. The good chili is for good people.
- **Gang:** *(Dee present)* *(Dee and Inés stand side by side at the stove in silence for a long time. Dee: "That's not stew." Inés: "No." Dee: "...Teach me.")*

**244. Gustav Oberholt** (`chr_gustav_oberholt`) · boilerman of the Grand Thermal, keeper of the steam tunnels · voice: hot, fatalistic, knows every valve by name · first: ch5_taking_the_waters
*Runs the boilers that heat the baths through a tunnel system that, unfortunately, goes under the bank.*
- **Greeting:** Don't touch the pipes. Don't touch the valves. Don't touch anything. Everything down here is angry.
- **High honor:** Valve eleven floods the east tunnel. Valve four vents it. If anybody tries to boil you down here, remember four.
- **Low honor:** If you're going to rob the bank through my tunnels, I'm going to be at lunch. A long lunch.
- **Arc:** `ch5_one_last_job`: when Ironside floods the tunnels, high honor Gustav is at valve four and vents the steam; low honor, the player has to find valve four in the fog. Epilogue (high honor): he runs the spa's boilers in People's Line, and the waters are "exactly the right temperature, for the principle of the thing".

**245. Brann Kett** (`chr_brann_kett`) · Ironside sergeant posted in Last Resort · voice: patient, flat, watches the bank all day from the hotel porch · first: ch5_one_last_job
*Has sat on the Grand Thermal's porch for three weeks waiting for something Coldwell told him would come up the street.*
- **Greeting:** Afternoon. Nice town. Quiet. I like quiet. Quiet means I'm early.
- **High honor:** You give money to the mud girl and the crazy mayor. You're too soft for what's coming. I'd ride on, friend.
- **Low honor:** You've got a face from a picture I've been given. Keep walking. Not yet. Soon.
- **Arc:** `ch5_mild_peril` onward: a recurring sinister presence on the porch (no combat until the job). `ch5_one_last_job`: leads the Ironside men upstairs. `ch5_the_long_ride`: leads the chase.


### Fort Contrition
The Marshal Service's desert stockade, a day's ride from Last Resort: adobe walls, a bell nobody rings
properly, a well, and cells. `ch5_fort_contrition` breaks out the pair captured in the Glory Hole.

**246. Cecil Muncy** (`chr_cecil`) · turnkey of Fort Contrition · voice: jangles, apologises to prisoners, locks them in anyway · first: ch5_fort_contrition
*Keeps the keys to eleven cells on a ring so large it has its own weight class.*
- **Greeting:** Visiting hours are never. Sorry. It's the rules. Sorry.
- **High honor:** Your friends in cell four said you'd come. They said you'd come polite. You've come polite. I'm going to go and look at the well for a while.
- **Low honor:** If you're here to break them out, I'll have to ring the bell. I don't know how to ring the bell properly. I'll do my best.
- **Arc:** `ch5_fort_contrition`: stealth route passes him; high honor, he "goes to look at the well" and leaves the ring on the hook.

**247. Mae Dorsey** (`chr_mae`) · cook at Fort Contrition · voice: tough, teasing, feeds prisoners better than guards · first: ch5_fort_contrition
*Feeds the prisoners first "because they can't leave and complain", and the deputies second.*
- **Greeting:** You're not a prisoner and you're not a deputy, so you're not eating. What are you?
- **High honor:** Your friends in four told me about your cook. The stew woman. Tell her I said she's a saint. Tell her the beans here are worse.
- **Low honor:** Out of my kitchen before I put you in a cell myself. I've got a key. I took one.
- **Arc:** `ch5_fort_contrition`: in the assault route she locks herself in the kitchen and shouts commentary through the door.

**248. Tobit Vance** (`chr_tobit`) · prisoner in cell five (horse thief) · voice: conversational, ingratiating, hoping to come along · first: ch5_fort_contrition
*Stole a mule from a judge and has been in the next cell to the gang's captured pair for two weeks, learning all their stories.*
- **Greeting:** Psst. You're breaking them out? Break me out. I'm very small. I fold.
- **High honor:** You let me out and didn't ask what I did. I stole a mule. From a judge. The mule was very unhappy with the judge.
- **Low honor:** Leave me, then. I'll tell the Marshal who did it. I'll tell her in detail. I've had two weeks to listen.
- **Cover:** *(the captured pair present)* Your friends talk about you all night. The posh one, the professor, you sleep with your hands folded like a dead duke. *(Cover -2: Pratt's theory, overheard.)*
- **Arc:** `ch5_fort_contrition`: optional rescue (honor +2). If freed, he turns up at the end of `ch7_terminus_by_night` with a borrowed mule and no explanation.

**249. Emory Stiles** (`chr_emory`) · bugler at Fort Contrition · voice: tries very hard, sounds very bad · first: ch5_fort_contrition
*Has practised the alarm call for two years and still plays the dinner call instead.*
- **Greeting:** *(lowers bugle)* Was that the alarm? It was supposed to be the alarm.
- **High honor:** You stopped and listened to me practise. Nobody listens. I played the alarm right once, for you. Nobody came. That's how I know it was right.
- **Low honor:** I'm going to play the alarm! *(plays the dinner call; the deputies go to dinner)*
- **Arc:** `ch5_fort_contrition`: if spotted, he sounds the "alarm", which is the dinner call, which clears the yard (a comedy stealth aid).

**250. Deputy Marshal Willa Cray** (`chr_willa`) · deputy marshal, Gage's rival on Bligh's task force · voice: brisk, competent, contemptuous of Gage's counting · first: ch5_fort_contrition
*Keeps her own ledger of the Grim Particulars' counts and has never once lost her place.*
- **Greeting:** Deputy Cray. I've got your counts. All of them. In order. Unlike some people.
- **High honor:** Count fifteen: helping a deputy who'd been thrown from his horse. Not a crime. I'm noting it anyway. In the other column.
- **Low honor:** I'm not Gage. I won't lose my place. Hands up, Calloway.
- **Trust:** *(after the reveal)* The heir. Of course you're the heir. I had you down as a dentist. *(beat)* I'm adding a count. "Lying to the Marshal Service about your occupation."
- **Arc:** `ch5_fort_contrition`: commands the fort while Bligh is in Last Resort "meeting a donor". She is the real threat in the assault route. `ch7_roll_call`: arrives with Bligh if `ledger_delivered`, and reads the Acting Chairman his counts without losing her place.

**251. Gunnar Brekke** (`chr_gunnar`) · blacksmith and farrier at Fort Contrition · voice: one word at a time, hammer in between · first: ch5_fort_contrition
*Shoes the posse's horses and makes the fort's shackles, and is ashamed of only one of those.*
- **Greeting:** *(clang)* Horse? *(clang)* Or trouble?
- **High honor:** *(looks at Biscuit)* Good feet. *(looks at Cash)* Good man. *(clang)* Go.
- **Low honor:** *(holds up a shackle)* Your size.

**252. Pilar Ybarra** (`chr_pilar`) · water-wagon driver supplying the fort · voice: dust-dry, every sentence a price · first: ch5_fort_contrition
*Hauls water across the salt flats to the fort, and can be bought, borrowed or persuaded, in that order.*
- **Greeting:** Water. Twenty cents a barrel. More if you're thirsty, less if you're nice.
- **High honor:** You want into the fort? My wagon goes in at noon. There's room behind the barrels for two. Or one big one and a dog.
- **Low honor:** My wagon goes in at noon. I'll tell the deputies who asked.
- **Arc:** `ch5_fort_contrition`: the high-honor stealth entry is hiding in her wagon; she drives the getaway if the jailbreak goes loud.

### Red Shelf Quarry
A terraced stone quarry cut into a red mesa, owned by an H.T. subsidiary and blasted daily. `ch5_dynamite_run`
steals blasting powder here.

**253. Foreman Burl Tenney** (`chr_burl`) · quarry foreman · voice: bellows, counts down from ten for everything · first: ch5_dynamite_run
*Counts down from ten before every blast, every meal and every sentence.*
- **Greeting:** Ten, nine, eight... state your business... three, two, one. Too late. Get out of the way.
- **High honor:** You carried the Holloway boy clear of the face before the blast. I counted from ten for you, slow. That's a gift.
- **Low honor:** Ten... *(stops)* ...I'm not finishing the count for you. Just run.
- **Cover:** *(Goldie present)* You know what a detonating cap's made of? Nobody here knows that. Where'd a cowboy learn chemistry? *(Cover -2; Goldie, delighted: "See?")*

**254. Philo Dunn** (`chr_philo`) · keeper of the quarry powder magazine · voice: whispers, always · first: ch5_dynamite_run
*Has kept the magazine for twelve years by never once raising his voice, in case it sets something off.*
- **Greeting:** *(whispering)* No boots with nails. No pipes. No sudden opinions.
- **High honor:** *(whispering)* You walked in soft and you shut the door soft. You understand. Take a crate. I'll write "evaporated".
- **Low honor:** *(whispering)* If you shoot in here, we'll both be very surprised for a very short time.
- **Arc:** `ch5_dynamite_run`: the stealth route to the powder goes through him; high honor, he simply lets Goldie take what she needs and asks her to sign for it. She signs "M. Pike, Chemist". He frames it.

**255. Matthias Kemble** (`chr_matthias`) · stonecutter at the quarry · voice: slow, grave, carves while talking · first: ch5_dynamite_run
*Cuts headstones from the quarry's best red stone in his own time, for anyone who can't afford one.*
- **Greeting:** Red stone's the best for names. It holds a letter longer.
- **High honor:** I'm cutting one for the Penrose boy who fell in the spring. No charge. You want to help me square it? It's good to do one thing slowly.
- **Low honor:** I'll cut you one. I'll leave the dates blank. Hopefully.

**256. Dub Holloway** (`chr_dub`) · mule boy at the quarry, 14 · voice: fast, ambitious, wants to drive a wagon · first: ch5_dynamite_run
*Leads the mule teams that haul stone and dreams of driving anything with wheels.*
- **Greeting:** You got a wagon? Can I drive it? I can drive anything. I've driven a mule. That counts.
- **High honor:** Your driver lady said I hold the reins proper. She timed me. I was slow. She said I'd be fast.
- **Low honor:** You robbed the quarry. Foreman docked us all a day. Thanks a lot.
- **Gang:** *(Nell present)* *(Nell times Dub driving the mule cart round the yard: "Two minutes ten. We can do one fifty." Dub, reverent: "We?")*

**257. Mr. Osbert Aske** (`chr_osbert`) · H.T. clerk at the quarry office · voice: thin, anxious, double-entry · first: ch5_dynamite_run
*Keeps the quarry's books for an H.T. subsidiary and is terrified of anyone named Harrowgate seeing them.*
- **Greeting:** Quarry business only. Are you quarry business? You don't look like quarry business. You look like head-office business.
- **High honor:** If anybody from head office ever asks, the powder losses are "evaporation". That's what I tell them. They believe me. They believe anything with a column.
- **Low honor:** I'll report the theft to Grand Terminus. They'll send someone. They always send someone worse.
- **Cover:** *(Virgil present)* *(Virgil and Osbert look at each other's ledgers.)* VIRGIL: "Your sevens are open." OSBERT: "Savings & Trust school?" VIRGIL: "...Yes." OSBERT: "So is his." *(he points at Cash's signature on a receipt) (Cover -5; this is one of Virgil's clues.)*

**258. Ma Odessa Greer** (`chr_odessa`) · cook at the quarry camp · voice: sharp, feeds everybody, trusts nobody · first: ch5_dynamite_run
*Feeds sixty quarrymen in a canvas kitchen and keeps a rifle by the bread.*
- **Greeting:** You eat, you pay. You don't pay, you wash. You don't wash, you leave.
- **High honor:** You washed without being asked. Sit. Pie's peach. I don't make pie for everybody. I make it for the ones who wash.
- **Low honor:** *(picks up the rifle, puts it down, picks up the bread knife)* Out.

### Slim Chance
A borax and silver camp in a salt basin west of Last Resort: tents, a stamp mill, a tent saloon, an
assay office and a lot of hope. Camp sign: *"Worth a try."*

**259. Uriah Penny** (`chr_uriah`) · prospector, eternal optimist · voice: certain of tomorrow · first: open world
*Has filed nineteen claims, struck nothing, and is certain the twentieth is the one.*
- **Greeting:** Claim twenty! This is the one. I can feel it. My knees can feel it.
- **High honor:** You dug with me a whole afternoon and never said "there's nothing here". I'll put you in my will. I own a lot of holes.
- **Low honor:** You laughed at my claim. The claim remembers.
- **Arc:** Epilogue: in every ending, a newspaper item: "SLIM CHANCE PROSPECTOR STRIKES SILVER ON TWENTY-FIRST CLAIM; 'TWENTIETH WAS CLOSE,' HE SAYS".

**260. Ingeborg Lind** (`chr_ingeborg_lind`) · assayer at Slim Chance · voice: precise, merciless, kind afterwards · first: open world
*Tells hopeful miners what their rocks are worth, which is usually nothing, as gently as arithmetic allows.*
- **Greeting:** Fifty cents to find out it isn't gold. Probably it isn't gold. Probably it's hope.
- **High honor:** For you, free. You brought me the Penny boy's rock instead of your own. That's a better assay than I can do.
- **Low honor:** It's pyrite. You're pyrite. Fifty cents.
- **Cover:** *(gang present)* `[HABIT CHECK: weighs the nugget in his palm and names its fineness ("Eighteen carat, a shade under.") / shrugs | -5]` Ingeborg: "...Correct. Who are you?"

**261. Mrs. Dolly Ruark** (`chr_dolly`) · keeps the tent saloon at Slim Chance · voice: loud, merry, waters nothing but the plants · first: open world
*Runs a saloon in a tent and a card game on a barrel, and settles every argument with a ladle.*
- **Greeting:** Come in out of the sun! It's hotter in here, but there's whiskey!
- **High honor:** You bought the whole tent a round and didn't make a speech about it. That's class. That's real class. Not the fancy kind.
- **Low honor:** I've got a ladle and I've used it on bigger hats than yours.

**262. Mahlon Brisco** (`chr_mahlon`) · borax teamster, drives a twenty-mule team · voice: enormous patience, enormous vocabulary of curses, none of it strong · first: open world
*Drives twenty mules and two wagons across the salt flats and has named every mule after a bishop.*
- **Greeting:** Afternoon. Mind the Bishop of Ely. He kicks. They all kick, but he means it.
- **High honor:** You helped me re-shoe the Archdeacon in the heat. You've a gentle hand with a hoof. Odd for an outlaw.
- **Low honor:** If you come near my team, the whole synod will kick you.

**263. Reverend Philemon Ash** (`chr_philemon`) · camp preacher of Slim Chance · voice: preaches in prospecting metaphors · first: open world
*Believes every soul is a claim with something in it, if you dig long enough.*
- **Greeting:** Brother! Every man is a claim. Some of us just haven't been assayed yet.
- **High honor:** You've got a vein of something good in you. I can see it. It's deep. You'll have to dig.
- **Low honor:** You're pyrite, brother. Shiny and false. I'll pray for you, which is like panning a dry creek.
- **Cover:** *(gang present)* You've a Latin grace? Say it for us! *(if Cash says it perfectly: Cover -5; Pratt: "He means 'Grub's up' in Roman.")*

**264. Yuen Tak-Wing** (`chr_takwing`) · surveyor at Slim Chance · voice: exact, wry, the only man who knows where the claims end · first: open world
*The only qualified surveyor in the basin; settles every claim dispute by chain and compass, and is right every time.*
- **Greeting:** Your claim ends at that stake. No, that one. The one you've been standing on.
- **High honor:** You asked me to check your boundary before you dug. Nobody asks first. They ask after, with guns.
- **Low honor:** You moved a stake. I'll know. I know where every stake in the basin is. I put them there.
- **Trust:** *(after the reveal)* The H.T. surveys? Done by men who never got off the train. *(hands over a map)* This one's right. Give it to your cousin. The engineer.

**265. Widow Consuelo Varela** (`chr_consuelo`) · owner of the richest claim in the basin · voice: shrewd, unbending, unimpressed by offers · first: open world
*Inherited a claim everyone laughed at and now owns the stamp mill, and has turned down the H.T. six times.*
- **Greeting:** If you're from the railroad, the answer is still no.
- **High honor:** You warned me about the man from the Savings & Trust before he arrived. He arrived. I was ready. Thank you.
- **Low honor:** If you're here to steal my silver, it's in the bank in Last Resort. Good luck with the bank.
- **Arc:** `ch5_mild_peril`: her silver is part of what's in the Last Resort vault; after `ch5_one_last_job` she sends the gang a letter: "If any of it was mine, keep it. If any of it was HIS, return it."

**266. Junie Mae Pettit** (`chr_junie_pettit`) · pans for silver dust, 11 · voice: patient, small, hums · first: open world
*Pans the stamp mill's runoff all day and has saved eleven dollars in flakes.*
- **Greeting:** Don't splash. Every splash is a flake.
- **High honor:** You panned with me all morning and gave me your flakes. That's two dollars! I'm rich! *(beat)* Are you rich? You pan like you've never needed to.
- **Low honor:** Go away. You splash.

**267. Ludlow Crabbe** (`chr_ludlow`) · claim jumper · voice: wheedling, quick to draw, quicker to run · first: open world
*Jumps claims after dark and argues boundaries with whoever's still awake.*
- **Greeting:** This claim's mine. Has been since last night. Very recently mine.
- **High honor:** You let me go with a warning. Nobody gives warnings. I'm going to go and be honest somewhere for a bit.
- **Low honor:** You're a claim jumper too. I can tell. You've got that look. Like you were born owning things.

**268. Cassia Noon** (`chr_cassia`) · mail rider between Slim Chance and Last Resort · voice: breathless, always mid-ride · first: open world
*Rides the forty miles to Last Resort and back every day and has never been robbed, because nobody can catch her.*
- **Greeting:** Mail out at ten, mail in at six! Don't hold me up! Nobody holds me up!
- **High honor:** You held the gate for me at a gallop and shut it behind. I'll carry your letters for nothing. Even the ones you don't send.
- **Low honor:** Try and rob me. Go on. I'll see you at the finish.
- **Gang:** *(Nell present)* *(Nell challenges her to a race to the Last Resort sign; Cassia wins by a length; Nell, radiant: "Again.")*

### Could Be Worse
A trading post and stage station at the crossroads of three dry roads, the only shade for twenty miles.
Sign over the door: *"It could."*

**269. Ephraim Toller** (`chr_ephraim_toller`) · proprietor of the Could Be Worse trading post · voice: relentless, cheerful comparative · first: open world
*Responds to every misfortune, including his own, with a worse one.*
- **Greeting:** Hot? Could be hotter. Thirsty? Could be a fish. Welcome to Could Be Worse.
- **High honor:** You paid in full and fixed my pump. Could be better? No. No, I don't think it could.
- **Low honor:** You're robbing me? Could be worse. Could be two of you.
- **Cover:** *(gang present)* You've never haggled in your life, have you? Could be worse. Could be a Harrowgate. Ha! *(Cash's face: if the Habit Check `[flinches / laughs | -2]` fails, Cover -2.)*

**270. Mrs. Verena Toller** (`chr_verena`) · Ephraim's wife, the post's actual brains · voice: dry, efficient, rolls her eyes audibly · first: open world
*Keeps the books, the guns, the stage timetable and her husband's optimism in check.*
- **Greeting:** Whatever he told you, it's a dollar more.
- **High honor:** You're the first customer who's thanked me instead of him. Take the good flour. It's under the bad flour.
- **Low honor:** I've a scattergun under the counter and no optimism whatsoever.

**271. Professor Cadwallader Finney** (`chr_cadwallader`) · travelling phrenologist · voice: grand, tactile, alarmingly accurate by accident · first: open world
*Reads characters from the bumps on people's heads for a quarter, and is occasionally, horribly, right.*
- **Greeting:** Your skull, sir! May I? A quarter. Science is never free.
- **High honor:** The bump of Benevolence! Enormous! Sir, you could feed a county. *(feels further)* ...Sir, you could BUY a county.
- **Low honor:** The bump of Larceny. Pronounced. Also the bump of Lying. They're touching, sir. That's rare.
- **Cover:** *(gang present)* The bump of Inheritance! I've only felt one like it, on a railroad director! *(Cover -5; Blame: "Fell off a train." Finney: "That would do it.")*

**272. Kee Yazzie** (`chr_kee`) · Diné silversmith, trades at the post · voice: quiet, exact, says the important thing last · first: open world
*Brings silver work to trade at Could Be Worse and judges the buyers more carefully than they judge the silver.*
- **Greeting:** Silver. Bracelets, buckles, buttons. Look all you want. Buying is a different conversation.
- **High honor:** You asked what the design meant before you asked the price. That's the right order.
- **Low honor:** Not for sale. Not to you.
- **Cover:** *(gang present, if Cash shows the christening silver)* That's good work. Old. Very rich family. *(beat)* The railroad came through my uncle's grazing to get that rich. *(Cover -5; played straight, no joke.)*

**273. Mrs. Orpha Gleason** (`chr_orpha_gleason`) · keeper of the Could Be Worse stage station · voice: brisk, matter-of-fact, times the stages · first: open world
*Changes the horses for three stage lines and has been robbed by the Parch brothers eleven times.*
- **Greeting:** Stage is due at four. It'll be robbed by five. Coffee?
- **High honor:** You're not the Parches. You don't take the passengers' rings. Here. Fresh horses for nothing. Ride careful.
- **Low honor:** You're worse than the Parches. At least Elroy apologises.
- **Arc:** `ch5_high_noon_ish`: Elroy Parch's challenge is posted at her station, on a card. "Delroy wrote it," says Orpha. "He's got lovely handwriting."

**274. Jehu Platt** (`chr_jehu`) · stagecoach driver on the Could Be Worse road · voice: philosophical about being robbed · first: open world
*Has been held up thirty-one times and considers it part of the timetable.*
- **Greeting:** Robbing us? Lovely. Passengers, hands up, it's the usual. *(to Cash)* Nobody's armed. Nobody ever is anymore.
- **High honor:** You let the old couple keep their wedding rings. *(tips hat)* Thirty-one robberies. You're the first gentleman.
- **Low honor:** Take what you want and be quick about it. I'm on a schedule. You're making me late for my next robbery.

**275. Miss Drusilla Cobb** (`chr_drusilla`) · retired schoolmistress, corrects wanted posters · voice: red pencil incarnate · first: open world
*Corrects the grammar and spelling on every wanted poster in the district and nails them back up.*
- **Greeting:** "Armd and dangerus." Honestly. *(corrects it)* There. Now you're properly dangerous.
- **High honor:** Your poster says "Cash Calloway, outlaw". I've added "and gentleman". It's not grammar. It's an opinion.
- **Low honor:** I've added "cad" to yours. Three letters. Unambiguous.
- **Cover:** *(gang present)* `[HABIT CHECK: points out that "whom" on the poster should be "who" / doesn't | -5]` Drusilla: "Young man, you're the first person in ten years who's corrected ME."

**276. Old Zebulon Marsh** (`chr_zebulon_marsh`) · desert hermit with a burro · voice: talks to the burro, the burro answers · first: open world
*Has wandered the Scorch for thirty years with a burro called Mrs. Fairbrother and knows every spring.*
- **Greeting:** Mrs. Fairbrother says you look thirsty. She's usually right.
- **High honor:** Mrs. Fairbrother likes you. She'll show you the hidden spring north of the mesa. She doesn't show everybody.
- **Low honor:** Mrs. Fairbrother says you're the sort that leaves gates open. She's never wrong about gates.

### Fair Warning
A water stop on the H.T. southern line, three buildings and a tank, plastered with warning signs.
Town-line sign: *"You've been told."*

**277. Lorne Ebbett** (`chr_lorne_ebbett`) · keeper of the Fair Warning water tank · voice: gloomy, accurate about danger · first: open world
*Has kept the tank for twenty years and warned every passenger about everything.*
- **Greeting:** Don't stand under the spout. Don't stand on the rail. Don't stand there either. Fair warning.
- **High honor:** You listened to every warning. Every one. *(moved)* Nobody listens. I'll tell you a secret: the 4:10 stops here three minutes longer than the timetable says. Fair warning.
- **Low honor:** You're going to rob the train. I can tell. Fair warning: I'm going to watch and say "I told you so" to everybody.

**278. Theda Brill** (`chr_theda`) · station agent and telegrapher at Fair Warning · voice: brisk, nosy, kind · first: open world
*Runs a station with no passengers and reads every wire that passes through out of boredom.*
- **Greeting:** Ticket? Nobody buys tickets here. Wire? Nobody sends wires here either. Hello! I'm so glad you're here.
- **High honor:** There's an Ironside wire just went down the line asking all agents to watch for a gold mare. I haven't seen a gold mare. I'm going to keep not seeing one.
- **Low honor:** There's an Ironside wire asking about a gold mare. I'm going to answer it.
- **Cover:** *(gang present)* There's a wire for a "Master C. Harrowgate, possibly passing". From a Plunkett. Very polite. Is that one of you? *(Cover -5; Blame: the Prussian.)*

**279. Nehemiah Sykes** (`chr_nehemiah_sykes`) · foreman of the Fair Warning section gang · voice: measured, commanding, an old track-layer's patience · first: open world
*Runs a track gang of twelve men keeping forty miles of desert line straight, on wages the H.T. pays late.*
- **Greeting:** That's my rail you're standing on. I keep it straight. Who keeps you straight?
- **High honor:** The paymaster's wages came early this month. Somebody robbed the pay coach and paid us direct. Neat envelopes. Correct to the penny. *(looks at him)* Thank you, whoever it was.
- **Low honor:** I've laid twenty years of track for men who never paid on time. I know your kind by the hands.
- **Cover:** *(Deacon present)* Ezekiel Moss! You laid Big Lonesome! *(they embrace; Deacon introduces Cash, who shakes hands with an H.T. foreman's grip; `[HABIT CHECK: shakes "like a director at a line-opening" / like a man | -2]`)*

**280. Mrs. Bessie Coombs** (`chr_bessie`) · runs the water-stop lunch hut · voice: rushed, warm, forty-five seconds per customer · first: open world
*Feeds an entire train's worth of passengers in the eleven minutes the engine takes water.*
- **Greeting:** Eleven minutes! Pie or sandwich? Both? Both!
- **High honor:** You helped me carry the urn out to the platform. Here. A whole pie for the road. I make eleven a day; one's for whoever helps.
- **Low honor:** Eleven minutes and you've wasted two of them being rude.

**281. "Lazy Ike" Thurber** (`chr_ike`) · rides the rods, philosopher of the freight cars · voice: unhurried, well-travelled, lies only about distances · first: open world
*Has ridden under every freight car on the H.T. and considers himself the railroad's most loyal passenger.*
- **Greeting:** Evening. Don't mind me. I'm the only man on this railroad who never paid a cent and never complained.
- **High honor:** You gave me your coat in the night and pretended you weren't cold. I rode under a director's car once. He did the same thing, through the floor. Had to be a family trait.
- **Low honor:** You'd rob a man who's got nothing. That's a special kind of rich.
- **Cover:** *(gang present)* I know a Harrowgate when I see one. Rode under the family car eighteen years ago. You've got the same way of standing on a platform. Like it's yours. *(Cover -5)*

**282. Bramwell Tibb** (`chr_bramwell`) · sign painter to the H.T. southern line · voice: anxious, thorough, paints warnings for everything · first: open world
*Paints every warning sign at Fair Warning, and has run out of things to warn about, so has started on feelings.*
- **Greeting:** Mind the paint. That's "DANGER: RAIL". This one's "DANGER: SUN". This one's just "DANGER", in general.
- **High honor:** I'm painting one about you. "CAUTION: DECENT MAN". It's small. You won't need a big one.
- **Low honor:** "BEWARE OF THE OUTLAW". Red. Large. With an arrow pointing at you.

### Around Mild Peril
The canyon hideout itself belongs to the gang (Chapter 5 camp). A few neighbours live in the rocks around
it. Town-line sign at the canyon mouth, put up by nobody knows: *"Some risk."*

**283. Rosaura Méndez** (`chr_rosaura`) · goatherd in the canyon country · voice: whistles more than she talks · first: ch5_mild_peril
*Grazes forty goats on the mesa tops and knows every path into the canyon, including the ones the gang doesn't.*
- **Greeting:** *(whistle)* You're the people in the canyon. I've known for a week. So have the goats.
- **High honor:** There's a way up the west wall a man can climb with a rope. Take it if the canyon ever gets crowded.
- **Low honor:** Stay off the north path. It's mine. And the goats', and they're less forgiving.
- **Arc:** `ch5_the_long_ride`: the gang rides back past her in silence; she whistles, once, and the goats go quiet too. Played straight.

**284. Thorvald Eide** (`chr_thorvald`) · hermit, claims he dug the canyon · voice: dignified, outraged · first: ch5_mild_peril
*Has lived above Mild Peril for forty years and is furious that Old Wick claims to have dug it, because he did.*
- **Greeting:** You're with the old liar? Wick? He says he dug this canyon. I dug this canyon.
- **High honor:** You believed me. Well. You nodded. A nod's enough at my age.
- **Low honor:** Wick and his friends. Liars all. I'll dig you a canyon of your own. A small one. Six foot.
- **Gang:** *(Wick present)* WICK: "I dug this canyon." THORVALD: "With what?" WICK: "Patience." THORVALD: "...That's what I used." *(they stare at each other for a long time and then share a pipe)*

**285. Zeruah Kemp** (`chr_zeruah`) · water witch (dowser) · voice: hums to a forked stick · first: ch5_mild_peril
*Found the natural spring the gang's hideout depends on, and wants credit and a cup of coffee.*
- **Greeting:** *(the stick dips)* Water. Under you. Also coffee, in your camp, I can smell it.
- **High honor:** You gave me coffee and the good chair. The stick says you're a kind man. The stick also says you're hiding something, but it says that about everybody.
- **Low honor:** The stick says you'll come to a dry end. The stick's very dramatic.
- **Cover:** *(gang present)* *(the stick points straight at Cash's saddlebags, where Biscuit's papers are)* Something valuable there. Paper. Old family paper. *(Cover -5; Blame: "Wanted posters. I collect them.")*

**286. Mrs. Fidelia Root** (`chr_fidelia`) · keeps the only ranch near Mild Peril · voice: stoic, practical, takes no sides · first: ch5_mild_peril
*Runs forty head of thin cattle at the canyon mouth and sells the gang eggs without asking questions.*
- **Greeting:** Eggs, milk, no questions. That's the arrangement.
- **High honor:** Your Captain paid me double and called me "neighbour". Nobody's called me that in nine years.
- **Low honor:** Eggs, milk, no questions, no credit. Not for you.
- **Trust:** *(after `ch5_the_long_ride`, if Cash rides past alone)* They came back without you. *(beat)* Eggs? You'll need eggs where you're going. Everybody does.

---

## HICKORY HOLLOWS

The east: steep wooded hills, hickory and oak, coal seams, singing chapels, and stills in every hollow.
The Epilogue happens here one year after the Convention, and the open world unlocks fully. Hollows people
take a long time to decide anything and then decide it again. The **Hollow Jug Society** (Granny Sorrow,
`chr_granny_sorrow`) runs the hills' real economy; the revenue men run after it.

**Epilogue variants.** Most Hollows NPCs react to which ending happened (bible Section 7). Lines marked
*(Chairman)*, *(Cousin)*, *(People's Line)* or *(Walk-Out)* replace the default where given. The Horse
ending plays as Cousin. Before the reveal, early free-roam visits use the Cover lines.

### Second Thoughts
The hill town of the Epilogue: a courthouse with two flagpoles (one for each opinion), the *Second
Thoughts Gazette* (always revising), a depot on a new branch line, and porches. Town-line sign:
*"Welcome! Or perhaps not."*

**287. Mayor Erastus Dimmock** (`chr_erastus`) · mayor of Second Thoughts (on reflection) · voice: decisive, then not · first: ep_second_thoughts
*Has been re-elected and un-elected nine times since the spring; currently mayor, pending reflection.*
- **Greeting:** Welcome to Second Thoughts! I'm the mayor. *(beat)* Currently. Check the *Gazette*.
- **High honor:** You're a fine man and I'd give you the key to the town. *(beat)* On reflection, a fine man doesn't need a key. *(beat)* Take the key.
- **Low honor:** I'm ordering you out of town. *(beat)* Tomorrow. Let's sleep on it.
- **Trust:** *(Chairman)* Mr. Chairman! Will you be opening the branch line? Or closing it? Either way, we'd like to have an opinion first. *(People's Line)* The People's Line stops here twice a day. I've voted for it and against it. I like it.
- **Arc:** `ep_second_thoughts`: welcomes the arriving train or rider; a running gag across the Epilogue: each visit, the *Gazette* says he is or isn't mayor. In the credits, he is mayor. Probably.

**288. Garnet Pruett** (`chr_garnet`) · editor of the *Second Thoughts Gazette* · voice: prints, reconsiders, prints again · first: ep_second_thoughts
*Runs the only paper in the Territory with a corrections column longer than its news.*
- **Greeting:** Morning edition's out. Afternoon edition corrects it. Evening edition corrects the correction.
- **High honor:** I'm running a story about you. "LOCAL VISITOR KIND." Then a correction: "VERY KIND." That's the first upward correction I've ever printed.
- **Low honor:** "OUTLAW IN TOWN." Correction: "STILL IN TOWN." Further correction: "WHY."
- **Cover:** *(early free roam, gang present)* You're the spit of the Harrowgate heir in the *Clarion* drawing. *(beat)* On second thought, no. *(beat)* On third thought... *(Cover -2)*
- **Arc:** `ep_second_thoughts`: his front page is the Epilogue's headline montage, ending-dependent: *(Chairman)* "NEW CHAIRMAN VISITS. RETRACTION: HE WAS NICE"; *(Cousin)* "MISS HARROWGATE CHAIRMAN. CORRECTION: MISS HARROWGATE, CHAIRMAN"; *(People's Line)* "PEOPLE'S LINE ARRIVES ON TIME. CORRECTION: TWO HUNDRED METRES PAST THE STATION"; *(Walk-Out)* "HEIR STILL ABSENT. HAVING LOVELY TIME, REPORTS TELEGRAM".

**289. Reverend Habakkuk Lowe** (`chr_habakkuk`) · minister of the Second Thoughts church · voice: warm, rhetorical, preaches both sides · first: ep_second_thoughts
*Every sermon has two endings, and he lets the congregation vote.*
- **Greeting:** Come in, friend. This morning's sermon is on forgiveness. Or vengeance. We'll see how the hymns go.
- **High honor:** I'm going to preach about a man who could have kept everything and gave some of it away. I'll give it the happy ending. For once, the vote won't be close.
- **Low honor:** This morning, vengeance. I've decided. *(beat)* I'll see how the hymns go.
- **Trust:** *(any gang member present)* Your Deacon fellow stood up in my church and told a story about a man he knew. It went on forty minutes. It was about himself. The congregation voted to let him finish.

**290. Mrs. Beatrix Moberly** (`chr_beatrix_moberly`) · keeper of Moberly's Mercantile · voice: brisk, accommodating, accepts all returns forever · first: open world
*Runs the only store in the Territory that takes back anything at any time for any reason, because everyone in town changes their mind.*
- **Greeting:** Buy whatever you like. Bring it back whenever you like. Most people do.
- **High honor:** You're the only customer this year who hasn't returned anything. I don't know what to do with you. Here's a peppermint.
- **Low honor:** You're not allowed to return anything. Ever. I've decided. *(beat)* Probably.

**291. Elkanah Rudd** (`chr_elkanah_rudd`) · depot agent at the new Second Thoughts station · voice: proud of the depot, nervous of the timetable · first: ep_second_thoughts
*Was a farmer until last spring, when the branch line came, and now runs the town's first station with the zeal of a convert.*
- **Greeting:** Welcome to Second Thoughts Station! Trains in, twice a day! Trains out, twice a day, unless they change their minds!
- **High honor:** I've kept a bench polished for you, special. No reason. You looked like a man who'd sit on a good bench.
- **Low honor:** If you're here to rob the train, the train's late. Rob something else.
- **Trust:** *(Chairman)* The Chairman's own car! On my siding! *(sees Cash's face)* ...You don't look happy, sir. *(Cousin)* Miss Harrowgate wrote me herself. About the timetable. She found a mistake. *(People's Line)* Your brakeman's here! Mr. Calloway! You're two hundred yards past the platform again, sir.

**292. Bascom Fry** (`chr_bascom`) · barber of Second Thoughts · voice: snips, stops, reconsiders · first: open world
*Gives half a haircut, takes a walk, and comes back to decide about the other half.*
- **Greeting:** Sit. I'll do the left side. Then we'll talk about the right.
- **High honor:** You sat through both halves without complaint. You've the patience of a man who's had his hair cut by a professional since he was a baby.
- **Low honor:** I'm doing the left side only. You can walk around like that and think about your choices.
- **Cover:** *(early free roam, gang present)* You've been barbered in the city. Proper Grand Terminus parting, grown out. I'd know it anywhere. *(Cover -2)*

**293. Mrs. Arabella Quint** (`chr_arabella`) · keeper of the Change of Mind saloon · voice: wry, patient, used to refunds · first: open world
*Runs the only saloon with a return policy on drinks: if you regret it within the hour, she pours you water.*
- **Greeting:** Whiskey? You can change your mind. Most do, about halfway down.
- **High honor:** You bought a round for the porch and didn't regret it. That's the first unregretted round this year. Here's one on me. You'll regret it. It's moonshine.
- **Low honor:** Your drinks are final sale. No changing your mind. That's how bad you are.
- **Trust:** *(any ending, gang present)* *(Lettie and Cash shooting bottles off her fence)* That's forty-three to forty-two on that hat, and I'll be returning the fence.

**294. Miss Thomasina Fairley** (`chr_thomasina`) · schoolteacher of Second Thoughts · voice: chalk-dust certainty · first: ep_second_thoughts
*Teaches thirty children, half of whom change answers before she's finished marking.*
- **Greeting:** Hat off. This is a schoolhouse. Even in the Hollows, a schoolhouse.
- **High honor:** You came to read to the children and you read the story to the end. Do you know how rare an ending is in this town?
- **Low honor:** Children, this is a man who made choices. Look at him. Make different ones.
- **Arc:** `ep_second_thoughts`: if Mattie Fisk (`chr_mattie`) was sent to school, she is Thomasina's star pupil and her assistant, correcting the *Gazette*'s corrections.

**295. Dr. Merritt Collier** (`chr_merritt`) · physician of Second Thoughts · voice: diagnoses, then gets a second opinion from himself · first: open world
*Gives a diagnosis, walks to the window, and gives a second one.*
- **Greeting:** You look well. *(walks to window)* You look tired. *(walks back)* You look well and tired.
- **High honor:** You're healthier than you were. Something's come off your chest. That's not medicine. That's just good.
- **Low honor:** Your liver's bad and your conscience is worse. I'm only qualified for the liver.

**296. Sheriff Boaz Truitt** (`chr_boaz`) · sheriff of Second Thoughts · voice: arrests, reconsiders, releases, re-arrests · first: open world
*Has never kept anyone in his jail overnight, because he always lets them out to sleep on it.*
- **Greeting:** You're under arrest. *(beat)* Go home and think about it. Come back in the morning if you still feel guilty.
- **High honor:** I've thought about it and decided you're not guilty. Of anything. In this county. Today.
- **Low honor:** You're under arrest. I'm not going to reconsider. *(beat)* I'm going to reconsider tomorrow.
- **Arc:** `ep_the_jug_line`: is supposed to help the revenue men stop the jug train, and changes his mind twice during the chase.

**297. Ormond Haskins** (`chr_ormond`) · blacksmith of Second Thoughts · voice: slow, rhythmic, quotes the hammer · first: open world
*Says the hammer tells him what to do and the hammer is undecided.*
- **Greeting:** *(clang)* The hammer says hello. *(clang)* The hammer says maybe.
- **High honor:** I'll shoe your mare for nothing. The hammer likes her. It's never liked anything gold before.
- **Low honor:** The hammer says no. The hammer's never said no before. You should think about that.

**298. Mrs. Leota Spence** (`chr_leota`) · livery keeper of Second Thoughts · voice: horse-first, plain-spoken · first: open world
*Boards horses and buys them back from owners who've changed their minds, which is most owners.*
- **Greeting:** Boarding's a quarter. Buying back's a dollar. People here buy a horse, sleep on it, sell it back.
- **High honor:** Your mare's the happiest horse I've stabled this year. She knows she's loved. You can see it in how she stands.
- **Low honor:** I'll board your mare. She deserves a night off from you.
- **Trust:** *(Hob present)* Your big friend asked if he could see my breeding book. Then he showed me his. *(beat)* His is better. Don't tell him.

**299. Shem Dockery** (`chr_shem`) · porch sitter, the Mercantile's east bench · voice: slow, sure, wrong · first: ep_second_thoughts
*Has sat on the same bench for thirty years and given his opinion on everything that has passed.*
- **Greeting:** Evening. Don't sit there. That's Asa's. He's thinking about coming.
- **High honor:** You sat with us an hour and didn't say a word. That's how you do a porch. Come back.
- **Low honor:** We've been talking about you. We've been talking about you since you came up the road.

**300. Asa Tipton** (`chr_asa`) · porch sitter, the Mercantile's west bench · voice: contradicts Shem, always · first: ep_second_thoughts
*Disagrees with Shem Dockery on principle and has done so since 1858.*
- **Greeting:** Whatever Shem said, he's wrong.
- **High honor:** Shem says you're a decent fellow. *(long pause)* ...He's right. First time. I'll have to sit down. I'm sitting down.
- **Low honor:** Shem says you're trouble. I'd argue, but I'm tired.
- **Trust:** *(Wick present)* WICK: "I knew your father." ASA: "You never did." WICK: "Bad hat. Good teeth." ASA: *(long pause)* "...That's him." SHEM: "He's right." ASA: "Don't you start."

**301. Mrs. Philadelphia Bratton** (`chr_philadelphia`) · postmistress of Second Thoughts · voice: careful, devoted to a letter's journey · first: ep_second_thoughts
*Holds every letter for a week before delivering it, in case the sender changes their mind; most do.*
- **Greeting:** Letter? It's been here a week. The sender hasn't asked for it back, so I suppose it's yours.
- **High honor:** Your mother writes to you here now. Every Sunday. She doesn't change her mind. It's very restful.
- **Low honor:** Your letters are being held. Indefinitely. Until you've thought about what you've done.
- **Arc:** `ep_second_thoughts`: hands Cash his mother's latest letter. Ending-dependent: *(Chairman, high honor)* "PROUD. COME TO DINNER. BRING THE GANG. HIDE THE SILVER." *(Cousin / People's Line)* "PROUD. WINNIE SENDS LOVE AND A BUDGET." *(Walk-Out)* "PROUD OF YOU. STILL CROSS. WRITE." *(Chairman, low honor)* none; the box is empty, and it plays straight.

**302. Jedediah Locke** (`chr_jedediah`) · undertaker and stonecarver · voice: grave, then revisionist · first: open world
*Carves the epitaphs in pencil first, because the families always change their minds.*
- **Greeting:** Afternoon. I've a stone needs an epitaph. "Beloved". Or "Tolerated". The family's deciding.
- **High honor:** If I ever do yours, it'll say "He came back." I've decided. In ink.
- **Low honor:** I've pencilled yours. Very lightly. In case you improve.

**303. Ora Mae Cutshall** (`chr_oramae`) · champion fiddler of the Hollows · voice: fiddle first, sentence second · first: open world
*Has won the Hollows fiddle contest eleven years running and is looking for anyone who can make it close.*
- **Greeting:** *(fiddles a phrase)* You play? *(phrase)* Nobody plays like me. *(phrase)* That's not boasting. It's arithmetic.
- **High honor:** I'll play you the one I don't play for anybody. It's about a man who came home. Sit down for it.
- **Low honor:** *(plays the fastest, angriest reel she knows at him until he leaves)*
- **Trust:** *(Amos present)* That boy plays like he's mad at the fiddle. *(beat)* Good. Now be mad at the tune. *(she teaches him for an hour; the final verse of the Ballad gets a new break)*

**304. Elzie Shope** (`chr_elzie`) · ginseng digger · voice: whispers about roots like secrets · first: open world
*Knows where every wild ginseng plant in the Hollows grows, and has never told a soul.*
- **Greeting:** *(whisper)* Don't step there. Don't step there either. Don't step.
- **High honor:** *(whisper)* You stepped where I stepped, every step. I'll show you one patch. One. Don't dig the little ones.
- **Low honor:** *(whisper)* You trampled a four-prong. Leave the hills. The hills want you to.

**305. Aunt Ivalee Buckner** (`chr_ivalee`) · quilt maker · voice: tells stories through the squares · first: ep_second_thoughts
*Makes a quilt for every family's big event and is making one about the Convention from newspaper descriptions.*
- **Greeting:** Sit, hold that corner. This square's the Convention. This one's the engine through the wall.
- **High honor:** I've put you in a square. That's you, holding the door for everybody. I did it in gold thread. Don't tell anyone it's gold. It's the only gold I'll ever own.
- **Low honor:** You're in a square. A small one. In the corner. In brown.
- **Arc:** `ep_last_invitation`: the finished quilt is the picnic blanket.

**306. Clell Moberly** (`chr_clell`) · the storekeeper's son, 9, wants to be a Plunkett agent · voice: whispers loudly, takes notes · first: ep_second_thoughts
*Has read all about the Convention and decided that the agency, not the gang, is the heroic part.*
- **Greeting:** I'm undercover. Don't look at me. I'm a barrel.
- **High honor:** Mr. Wren gave me a card once. It says "You are cordially invited." To nothing. I keep it in my best pocket.
- **Low honor:** I've been following you. I've written down all your crimes. I've got eleven. Is lying a crime? Twelve.
- **Arc:** `ep_last_invitation`: Agent Finch, in a barrel disguise, sits beside Clell's barrel at the picnic. They are both very proud.

**307. Squire Peyton Overby** (`chr_peyton`) · justice of the peace · voice: pronounces, then rescinds · first: open world
*Marries couples on Saturday and annuls them on Monday, at no charge, for reflection.*
- **Greeting:** You'll be wanting a marriage? Or an annulment? I do both. Often for the same couple.
- **High honor:** I've thought about it, and I find in your favour. On everything. In advance.
- **Low honor:** I find against you. I'll rescind it if you're nicer by Monday.

**308. Bandmaster Ferdinand Klug** (`chr_ferdinand`) · leader of the Second Thoughts Silver Band · voice: conducts conversation · first: ep_second_thoughts
*Leads a nine-piece brass band that plays every arrival, though it can never decide which tune.*
- **Greeting:** *(baton up)* Welcome! *(the band starts two different tunes)* We're working on it.
- **High honor:** We've learned a tune for you. It's a waltz. Somebody hummed it at the depot. A quadrille, really.
- **Low honor:** *(the band plays a funeral march, then a polka, then gives up)*
- **Arc:** `ep_second_thoughts`: the band plays the Harrowgate Quadrille, badly, at the depot; in every ending, Cash hums along, and nobody minds any more.

**309. Mrs. Electa Swain** (`chr_electa`) · keeper of the Hesitation House inn · voice: brisk, practical, holds two rooms for everyone · first: open world
*Keeps every guest's room and a spare, in case they change their mind about the first.*
- **Greeting:** Room? I'll give you two. You'll want the other one by midnight. Everybody does.
- **High honor:** You stayed in the first room all night. Nobody does that. I'm giving you a discount for certainty.
- **Low honor:** One room. The small one. No second thoughts for you.

**310. Mr. Everard Pocock** (`chr_everard_pocock`) · private secretary to the Chairman (Chairman ending only) · voice: meticulous, weary, affectionate in spite of himself · first: ep_second_thoughts
*Keeps the Chairman's diary, which the Chairman never reads, and arranges the Friday train robberies "by arrangement".*
- **Greeting:** Mr. Chairman. You have a board meeting at ten, a ribbon at noon, and a robbery at four. I've moved the robbery to three. You'll want to watch.
- **High honor:** *(Chairman, high honor)* The Grim Particulars have sent their Friday request. They'd like the 4:10. I've put it in the diary as "Inspection". It's the only appointment you've never missed.
- **Low honor:** *(Chairman, low honor)* Your gang has sent no request this Friday, sir. Or any Friday. Shall I have the Courtesy drawn? You seem to enjoy being bathed now.
- **Arc:** `ep_second_thoughts`: in the Chairman ending he is the mission giver (plot.md: "Chairman ending: Cash's secretary"). `ep_the_jug_line`: in the Chairman ending, he files the jug train under "freight, liquid, regrettable".

**311. Orlena Hix** (`chr_orlena`) · sells sassafras, sorghum and remedies from a wagon · voice: sing-song, folksy, sharp under it · first: open world
*Sells sassafras tea at the courthouse steps and diagnoses whatever's wrong with you for free.*
- **Greeting:** Sassafras for the blood, sorghum for the temper. You look like you need both.
- **High honor:** Your blood's good. Your temper's good. You just need sleep. Take the tea anyway; it's free for the good ones.
- **Low honor:** Your blood's bad, your temper's worse, and I'm out of sorghum.

### Half a Mind
A coal camp in a hollow south of Second Thoughts, owned by the H.T. Coal Company: a tipple, a breaker,
company houses, a company store and a union nobody's allowed to mention. Camp sign: *"We're of two minds
about it."*

**312. Mr. Garrick Doane** (`chr_garrick_doane`) · superintendent of the Half a Mind mine · voice: smooth, regretful, quotes the Acting Chairman's memoranda · first: open world
*Runs the mine "rationally, efficiently and regrettably", in that order.*
- **Greeting:** Visitors sign in. Visitors sign out. Visitors do not talk to the miners about wages.
- **High honor:** You're the sort who asks how many men we lose a year. Don't. I'll have to tell you, and then neither of us will sleep.
- **Low honor:** If you're agitating, the company police are very good at their jobs. Better than me at mine.
- **Trust:** *(Chairman / Cousin / People's Line)* A letter came from head office. Wages up, hours down, a doctor on site. Signed by... *(reads)* ...oh. Oh, it's YOU. *(Walk-Out, no Ledger)* Nothing's changed. Nothing ever will. Sign in.

**313. Anson Kovach** (`chr_anson`) · coal miner and union organiser · voice: quiet, iron, chooses each word like a shot · first: open world
*Has organised four hundred miners in secret, a few at a time, by never saying the word "union" above ground.*
- **Greeting:** Not here. Not above ground. Say what you want in the mine, or not at all.
- **High honor:** You gave the widows' fund a hundred dollars and asked us to say it came from "the Board". *(beat)* It did, didn't it.
- **Low honor:** You've the hands of the men who own this mine. Go back to them.
- **Trust:** *(after the reveal, any ending except Chairman low honor)* We'll be wanting a meeting. With the railroad. On our terms. In the mine. *(beat)* You'll come down? *(If Cash agrees: honor +5.)*
- **Arc:** Epilogue: in Cousin and People's Line endings, the meeting has happened; the camp sign has been repainted *"We've made up our minds."*

**314. Zofia Kovach** (`chr_zofia`) · runs the camp's boarding house; Anson's wife · voice: fast, fierce, maternal · first: open world
*Feeds forty single miners and knows every one's mother's name.*
- **Greeting:** Eat. Then talk. Then eat again.
- **High honor:** You took a shift on the tipple to cover for Kálmán when his wife was sick. Kálmán told everybody. You're getting the big plate.
- **Low honor:** You eat standing. And you wash your own plate. And then you go.

**315. Petey Ruszkowski** (`chr_petey`) · breaker boy, 11 · voice: coughs, jokes, picks slate · first: open world
*Picks slate from coal ten hours a day and makes up songs about the foreman.*
- **Greeting:** Mister! Wanna hear the song about the foreman? It rhymes "Doane" with "moan".
- **High honor:** You got me out of the breaker for the afternoon and taught me to shoot a bottle. I hit one! The foreman's going to be so angry!
- **Low honor:** You're like the foreman. Tall and you don't look down.
- **Arc:** Played straight. Epilogue: in Cousin and People's Line endings, the breaker employs no one under fourteen and Petey is at Thomasina Fairley's school; in other endings he is still in the breaker, and still singing.

**316. Coy Laughlin** (`chr_coy`) · mule driver in the mine · voice: dark humour, talks to the mule in the dark · first: open world
*Drives a pit mule called Lantern that has not seen daylight in six years and is the best friend he has.*
- **Greeting:** Mind your head. Lantern minds his. Lantern's smarter than both of us.
- **High honor:** You asked about Lantern. Nobody asks about the mules. *(beat)* When they shut the old seam, will you buy him? He'd like a field. He's never seen a field.
- **Low honor:** Lantern doesn't like you. Lantern's never wrong in the dark.
- **Arc:** If Cash buys Lantern ($15), the mule appears in the epilogue in a meadow above Second Thoughts, blinking at the sky. A straight beat.

**317. Waldo Pinch** (`chr_waldo`) · clerk of the Half a Mind company store · voice: miserable, honest, hates his own prices · first: open world
*Sells to miners on credit at prices set in Grand Terminus, and writes every debt down with visible pain.*
- **Greeting:** Scrip or coin? Coin's a better deal. I'm not supposed to say so. I keep saying so.
- **High honor:** Somebody paid off the whole camp's slate last night. Every page. I've been sitting here crying for an hour. Was it you? Don't tell me. I'd have to write it down.
- **Low honor:** Prices are on the wall. They're bad. For you, they're worse.

**318. Gwilym Probert** (`chr_gwilym`) · leads the miners' choir · voice: a tenor that fills the hollow · first: open world
*Leads forty miners in four-part harmony every Sunday, and they sing better tired than most choirs sing rested.*
- **Greeting:** Sunday, half past six, in the lamp house. Come and listen. Or come and sing. Singing's better.
- **High honor:** You stood at the back with your hat off for the whole hymn. Most visitors leave at verse two. You've a good ear. Sing.
- **Low honor:** We'll sing for you anyway. It's a hymn for sinners. You're in luck.
- **Trust:** *(Amos and Absalom present)* *(the choir picks up the Ballad and sings it in four parts; the twins, overwhelmed, play along without arguing; Trust +1)*

**319. Elfreda Toms** (`chr_elfreda`) · keeper of the mine canaries · voice: tender, birdlike, fierce for her birds · first: open world
*Keeps thirty canaries for the gas tests, names them all, and goes down with each one.*
- **Greeting:** Shh. This is Hymn. This is Psalm. This is Mr. Mustard. He's retired.
- **High honor:** You brought birdseed. Real birdseed. Hymn sang for you. She doesn't sing for anybody.
- **Low honor:** The birds go quiet when you come in. That's what they do for gas.

**320. Cicero Battle** (`chr_cicero`) · coal miner, war veteran, treasurer of the union's secret fund · voice: measured, grave, keeps sums in his head · first: open world
*Fought in a war, laid track, and now cuts coal, and keeps the union's money in a place nobody has ever found.*
- **Greeting:** Evening. If you're looking for the fund, you won't find it. If you're looking for me, you have.
- **High honor:** I've kept accounts for four hundred men for six years and never been four dollars short. I hear your treasurer was. *(beat)* I'm sorry. That's a hard thing in a family.
- **Low honor:** I've seen men like you count other people's money. I count mine where you can't see.
- **Trust:** *(Virgil present, if spared and later reconciled in the Epilogue)* VIRGIL: "Your columns are beautiful." CICERO: "Yours were too. Before." *(Virgil hands him four dollars for the fund. Cicero writes it down.)*

**321. Ugo Fabbri** (`chr_ugo`) · shot-firer (powder man) at the mine · voice: excitable, precise, gestures with lit matches · first: open world
*Fires the charges underground and believes dynamite is "a kind of opera".*
- **Greeting:** Stand back! Not for the powder. For the gestures. I gesture.
- **High honor:** Your dynamite woman sent me a letter. Six pages on blasting gelatine. I wept. Tell her yes. Tell her YES.
- **Low honor:** If you light anything in my mine without asking, I'll gesture you out.
- **Trust:** *(Goldie present)* *(Goldie and Ugo shout at each other joyfully about nitroglycerin; Goldie, to Cash: "He's a POET." Cash: "Everyone's a poet to you." Goldie: "Everyone with fuse is.")*

### Change of Heart
A chapel community in a high hollow, known for shape-note singing, quilts and bees. Sign at the bridge:
*"We've reconsidered."*

**322. Elder Keziah Stamper** (`chr_keziah_stamper`) · elder of the Change of Heart chapel · voice: plain, slow, unbending kindness · first: open world
*Leads a chapel that has forgiven, in its time, two horse thieves, a revenue man and a bear.*
- **Greeting:** Welcome, stranger. We've forgiven worse than whatever you've done. We've forgiven a bear.
- **High honor:** You don't need forgiving. You need to stop asking for it and sit down to supper.
- **Low honor:** We'll forgive you. It'll take a while. The bear took two years.

**323. Ozro Whitt** (`chr_ozro`) · singing master, teaches shape-note singing · voice: beats time on everything · first: open world
*Teaches the hollow to sing from shape notes and beats time on the table, the pew and your shoulder.*
- **Greeting:** Fa, sol, la. Sit. Sing. *(beats time on his knee)*
- **High honor:** You read the shapes first time. You've had music. Proper music. Doesn't matter. Here it's loud music. Sing louder.
- **Low honor:** You sing like you've got something to hide. Open your mouth. Wider. Hide nothing.
- **Cover:** *(early free roam, gang present)* You read music! Full score, I'd bet! Who taught a cowhand to read a full score? *(Cover -5)*

**324. Mrs. Bethia Gentry** (`chr_bethia`) · beekeeper · voice: calm as honey, talks the bees through the news · first: open world
*Tells her bees every piece of news in the hollow, as the custom is, and swears they have opinions.*
- **Greeting:** Slow hands near the hives. I'm telling them about the Convention. They're shocked.
- **High honor:** The bees settled when you walked by. They like you. They're never wrong. They were wrong once, about a preacher.
- **Low honor:** The bees went loud when you came up the path. I'd go back down it.
- **Trust:** *(any ending)* I told the bees about you and the gang. *(beat)* They're glad. They like a family that comes back.

**325. Altha Ricker** (`chr_altha`) · weaver of the hollow · voice: rhythmic, counts threads aloud · first: open world
*Weaves coverlets on a loom that was her great-grandmother's, and will weave you into one if you stay long enough.*
- **Greeting:** Forty-one, forty-two. Mind the treadle. Forty-three.
- **High honor:** I'll weave you a blanket for your horse. Blue. She'll look less gold under it. *(beat)* That's what you want, isn't it? I've heard.
- **Low honor:** I'll weave you nothing. I'll count you as a knot.

**326. Whit Mabe** (`chr_whit`) · old soldier, tells his war four different ways · voice: crisp, then confused, then crisp · first: open world
*Fought in the war, and has since told the story from both sides, both winning, both losing.*
- **Greeting:** I was at the river crossing. Or the ridge. Either way I was very brave.
- **High honor:** You've seen a fight. Not a war, a fight. You stand like a man who's been taught to stand by a fencing master. *(beat)* I had one of those. No I didn't.
- **Low honor:** I fought for men like you. Or against. I'll decide when you've gone.
- **Cover:** *(early free roam, gang present)* That's a sabre-trained stance, that is. Cavalry officer's school. Or a very rich boy's tutor. *(Cover -5)*

**327. Brother Lige Hensley** (`chr_lige`) · temperance farmer, the one sober man in the Hollows · voice: gentle, tired, surrounded by moonshine · first: open world
*Runs the only dry farm in a county of stills and is treated by his neighbours as a curiosity, like a two-headed calf.*
- **Greeting:** Buttermilk? It's all I've got. Everybody else has the other thing.
- **High honor:** You drank my buttermilk and said it was good. You're a liar, but a kind one.
- **Low honor:** You smell like Granny Sorrow's still. Go and stand downwind.

**328. Aunt Tennie Bowles** (`chr_tennie`) · granny-woman, healer and midwife of the hollow · voice: blunt, certain, has seen everybody born · first: open world
*Doctors the hollow with roots, poultices and blunt talk, and has never once been surprised.*
- **Greeting:** Sit. Show me where it hurts. Not there. The other place. The place you don't show.
- **High honor:** You're mending. Inside. It shows in the eyes. Keep on.
- **Low honor:** I've a poultice for that. It stings. I'll make it sting more.

**329. Jink Ritter** (`chr_jink`) · carves willow whistles, 12 · voice: whistles answers · first: open world
*Carves a whistle for everyone who passes, each tuned to "their note".*
- **Greeting:** *(whistles)* That's your note. Here. It's yours now.
- **High honor:** I made yours special. It plays a waltz. Just the first bit. A man at the depot was humming it.
- **Low honor:** I made yours. It only plays one note. Low. Sour.

### Neither Here Nor There
A crossroads with a tavern, a wheelwright, a signpost that points every way, and the Hollows' busiest
stopping place for peddlers and circuses. Sign: *"You're halfway."*

**330. Mrs. Damaris Quarrie** (`chr_damaris`) · keeper of the Halfway Tavern · voice: weary hospitality, serves halves · first: open world
*Serves half-pints, half-portions and half-truths at the exact middle of everywhere.*
- **Greeting:** Half a pint? Half a plate? We do halves. You're halfway.
- **High honor:** For you, a whole one. Of everything. You've the look of a man who's finally arrived somewhere.
- **Low honor:** For you, a quarter. You're not even halfway to decent.

**331. Lemoine Haskett** (`chr_lemoine`) · peddler working the Hollows · voice: patter, honest about being a peddler · first: open world
*Sells pots, pins, ribbons and almanacs from a wagon pulled by a horse he calls "the Business".*
- **Greeting:** Pins, pots, ribbons, almanacs! The almanac says rain. The almanac is always wrong. That's how you know.
- **High honor:** You bought a ribbon for the girl at the tavern and didn't say it was from you. That's style. I've never had style. I sell it.
- **Low honor:** For you, the cracked pot. Full price.
- **Cover:** *(early free roam, gang present)* *(he holds up sheet music)* The Harrowgate Quadrille, ten cents! "The waltz every gentleman hums when nervous!" You'll want this, sir, you were humming it! *(Cover -2)*

**332. Corbin Fogle** (`chr_corbin`) · keeper of the crossroads signpost · voice: indecisive, cheerful · first: open world
*Repaints the signpost arrows every week because nobody can agree where anywhere is.*
- **Greeting:** Second Thoughts is that way. Or that way. I'm repainting it Tuesday.
- **High honor:** I've painted you an arrow. It says "HOME". I don't know where it points. I thought you would.
- **Low honor:** I've turned every arrow the wrong way. Just for today. Just for you.

**333. Arlis Combs** (`chr_arlis`) · wheelwright at the crossroads · voice: hums, measures twice, speaks once · first: open world
*Builds wheels for every wagon in three counties and can tell how a man drives from how his wheels wear.*
- **Greeting:** Your wheels? No wheels. You ride. A rider's got no patience. Wheels teach patience.
- **High honor:** Your driver brought me a buckboard. She drives it like she hates the road and loves the wagon. I'll true her wheels free. For love.
- **Low honor:** I'll fix your wheel. I'll fix it to squeak.
- **Trust:** *(Nell present)* *(Nell and Arlis discuss axle grease for half an hour. Nell, walking away: "I'm going to marry that wheel.")*

**334. Madame Rosina Delacorte** (`chr_rosina`) · retired circus equestrienne, runs a one-ring show · voice: grand, theatrical, unexpectedly tender · first: open world
*Tours the Hollows with a one-ring circus, three horses and a strongman, and rode with a young equestrienne called Honoria in 1859.*
- **Greeting:** Step right up! One ring! Three horses! One strongman! Very strong!
- **High honor:** You ride like her. I saw it from the ring. The seat. The hands. *(quietly)* I rode with your mother, Cornelius. Before she married. She could stand on a cantering horse and pour tea.
- **Low honor:** You ride like a sack of meal. Your mother would weep.
- **Cover:** *(early free roam, gang present)* That seat! I've only seen that seat once, on a girl called Honoria, in 1859! *(Cover -5; it means nothing to the gang yet, but Hen writes the name down.)*
- **Arc:** Open world. If met before `ch7_mother`, Honoria in that mission says: "Rosina! Is she still alive? Is she still upright? She owes me a horse."

**335. Ninian "Battling" Shaw** (`chr_ninian`) · bare-knuckle boxer at Madame Delacorte's circus · voice: gentle, punch-drunk, poetic · first: open world
*Fights all comers for a dollar, loses on purpose to children, and reads poetry between bouts.*
- **Greeting:** Fight? A dollar. Three rounds. I'll go easy if you're under twelve or over eighty.
- **High honor:** You let the farm boy win against you. I saw. That's the hardest punch to pull. You've got a gentleman's guard. Old school. Very old.
- **Low honor:** I'll go hard. I don't usually. You're an exception.

**336. Thurston Mays** (`chr_thurston`) · guard on the Hollows mail coach · voice: nervous, heavily armed, deeply polite · first: open world
*Guards the mail coach with a shotgun he has never fired, out of a fear of loud noises.*
- **Greeting:** Mail coach! Please don't rob it! I'd rather not shoot! I've never shot!
- **High honor:** You waved us through. You didn't even look at the strongbox. *(beat)* I'm going to write to the company about you. Positively.
- **Low honor:** If you rob the coach, please do it quietly. I'm not good with noise.

### The Hollow Jug Society and the Revenue Men
Granny Sorrow's moonshiners run stills in every hollow, a "jug line" of fast wagons and handcars down
the old coal spurs, and the best intelligence network in the Territory. The revenue men run after them,
slowly. `ep_the_jug_line` runs a jug train past them.

**337. Vestal Sorrow** (`chr_vestal`) · still-master, Granny Sorrow's grandson · voice: quiet, technical, proud of a clean run · first: ep_the_jug_line
*Has run Granny's main still since he was twelve and treats proof like a religion.*
- **Greeting:** Mind the worm. That's the copper coil. It's older than me and better behaved.
- **High honor:** Granny says you're all right. Granny's never said that. Have a taste. Small one. It's a decision you'll regret.
- **Low honor:** Granny says you're the railroad. Granny says the railroad's never once been on time. Get off our hill.
- **Cover:** *(early free roam, gang present)* `[HABIT CHECK: names the vintage of the moonshine ("Tuesday?") / just drinks it | -2]` Vestal: "...It WAS Tuesday."

**338. Merle Sorrow** (`chr_merle`) · official taster of the Hollow Jug Society · voice: very slow, very certain · first: ep_the_jug_line
*Tastes every batch and has the final say on whether it goes down the jug line.*
- **Greeting:** *(sips)* ...No. *(sips another)* ...Yes. Hello.
- **High honor:** You've got a palate. A trained one. Don't tell me where. Just help me with this batch. It's arguing with itself.
- **Low honor:** You'd drink lamp oil if it came in a nice glass. Get out of the tasting shed.

**339. Odell Spurlin** (`chr_odell`) · jug runner, drives the fastest wagon in the Hollows · voice: drawls, then drives like a scalded cat · first: ep_the_jug_line
*Has outrun the revenue men eighty-one times and timed every one.*
- **Greeting:** You ride? I drive. Driving's riding with more things to hit.
- **High honor:** Your driver says she's faster than me. *(beat)* She is. Don't tell anybody. I'll never hear the end of it.
- **Low honor:** I'll run you off the road and call it a race.
- **Trust:** *(Nell present)* *(they race the jug wagon against the handcar; whoever wins, both demand a rematch; this is the epilogue's Nell scene if she's not driving the People's Line)*
- **Arc:** `ep_the_jug_line`: drives the lead wagon or rides the handcar; his times are the mission's medal targets.

**340. Lonnie "Jug" Ledford** (`chr_lonnie`) · plays the jug in the Society's jug band · voice: hums into everything · first: ep_the_jug_line
*Plays a moonshine jug like a tuba and believes the band's music makes the mash ferment faster.*
- **Greeting:** *(blows a jug note)* That's hello. *(blows a lower note)* That's how are you.
- **High honor:** You hummed the right note on the first try. Join the band. You'd be the washboard. Everybody starts on washboard.
- **Low honor:** *(blows a note so low the jars rattle)*
- **Trust:** *(Amos and Absalom present)* Fiddle, harmonica, jug. That's a band. *(the twins agree, which has never happened)*

**341. Pharaoh Sorrow** (`chr_pharaoh`) · Granny Sorrow's elder brother, 92, guards the main still · voice: deaf, delighted, armed with a musket older than the Territory · first: ep_the_jug_line
*Has guarded the family still since before the railroad, and is the only person Granny Sorrow calls "the young one" who's older than her.*
- **Greeting:** WHO'S THAT? A REVENUER? *(squints)* NO. A RAILROADER. WORSE. COME IN.
- **High honor:** YOU'RE ALL RIGHT. YOU LET GRANNY WIN AT CARDS. SHE KNEW. SHE LIKED IT.
- **Low honor:** I'VE GOT A MUSKET AND A LONG MEMORY. THE MUSKET'S BETTER.
- **Trust:** *(Wick present)* WICK: "I knew your father." PHARAOH: "I KNEW YOURS." *(they stare at each other; then they both laugh until they have to sit down)*

**342. Revenue Inspector Royal Stimson** (`chr_royal`) · chief of the Territory revenue men in the Hollows · voice: methodical, unlucky, tireless · first: ep_the_jug_line
*Has hunted the Hollow Jug Society for nine years and found eleven stills, all of them empty and recently thanked.*
- **Greeting:** Revenue Service. Any spirits on your person? Any spirits nearby? Any spirits at all?
- **High honor:** You're the Harrowgate fellow. The one who stood up at the Convention. *(beat)* I'm still going to search your wagon. But I'm going to do it respectfully.
- **Low honor:** I'll search you, your horse and your hat. I've found jugs in hats.
- **Trust:** *(Chairman)* Mr. Chairman, sir! Your railway police are with me today. We'll stop that jug train together! *(Cash's choice in `ep_the_jug_line` decides whose side his police end up on.)*
- **Arc:** `ep_the_jug_line`: the revenue men who stop the jug train. Main choice: bluff (he believes the heir, barely), shoot it out, or let Granny Sorrow talk (she offers him a taste; he has been waiting nine years to be offered a taste).

**343. Deputy Claude Peebles** (`chr_claude`) · revenue deputy, secretly fond of the product · voice: stern, then dreamy · first: ep_the_jug_line
*Confiscates every jug he finds and has never once logged one in the evidence room.*
- **Greeting:** Revenue Service! Any jugs? Hand them over. For evidence. I'll be taking them to evidence. Personally.
- **High honor:** You're not a bad sort. If you had a jug, a small one, for evidence...
- **Low honor:** You're under arrest. Is that a jug? You're under arrest, but give me the jug first.

**344. Elam Tackett** (`chr_elam`) · revenue informant · voice: shifty, greedy, very bad at whispering · first: ep_the_jug_line
*Sells the revenue men the location of stills that Granny Sorrow has already moved, and is paid by both sides.*
- **Greeting:** *(loud whisper)* I've got information. About stills. Very secret. *(louder)* VERY SECRET.
- **High honor:** I like you. I'm going to tell the revenue men you went the other way. Granny's paying me to anyway.
- **Low honor:** I'll sell you to the revenue men. They pay a dollar. Granny pays two to not. I'm going to think about it.

**345. Captain Sterling Hume** (`chr_sterling`) · commander of the Harrowgate Railway Police (Chairman ending only; replaced Ironside) · voice: crisp, deferential, slightly frightened of his employer · first: ep_the_jug_line
*Was hired after Ironside was disbanded and has been told only one rule: no live ammunition near the Chairman's friends.*
- **Greeting:** Mr. Chairman, sir. Railway Police, Hollows detachment. What are our orders, sir? Please say they're simple.
- **High honor:** *(Chairman, high honor)* Sir, I take it we're... not really stopping the jug train, sir? Understood, sir. We'll chase it very sincerely.
- **Low honor:** *(Chairman, low honor)* Orders received, sir. We'll stop it. All of it. Whatever it costs.
- **Arc:** `ep_the_jug_line` (Chairman ending): replaces the revenue men's posse; his conduct follows Cash's honor.

### The High Hollows
The ridges above Second Thoughts: the picnic hilltop, hunters' trails, coal-seam caves and the
mail-mule track.

**346. Old Eben Gaddis** (`chr_eben`) · keeper of the hilltop meadow above Second Thoughts · voice: slow, sure, gives each season a name · first: ep_last_invitation
*Has mown the meadow on the hilltop for fifty years and says it's the best place in the Territory to end anything.*
- **Greeting:** Good place for a picnic. Good place for a funeral. Good place for a proposal. Same grass.
- **High honor:** There's a party coming up the hill. Grey coats. Hampers. A string quartet. *(beat)* Friends of yours? They asked me to mow special.
- **Low honor:** Keep off the meadow. It's been mown for better men.
- **Arc:** `ep_last_invitation`: has mown the meadow for Mr. Wren's picnic. When the credits roll, he is sitting at the edge of the blanket with a plate. Nobody invited him. Mabel had a place set anyway.

**347. Velma Dorton** (`chr_velma`) · rides the mail mule over the ridges · voice: brisk, sings to the mule on the hills · first: open world
*Carries the mail to the ridge farms on a mule named Assurance, rain or snow or revenue men.*
- **Greeting:** Mail! Assurance doesn't stop. Catch!
- **High honor:** Assurance let you scratch her ears. She doesn't do that. You've a way. I've a letter for you; it's from the city, it's underlined.
- **Low honor:** Assurance bit you. She's a good judge.

**348. Caleb Jarrell** (`chr_caleb_jarrell`) · hermit who lives in an abandoned coal drift · voice: echoing, cheerful, a little mad · first: open world
*Lives in a played-out coal drift and claims he can hear the H.T.'s trains through the rock all over the Territory.*
- **Greeting:** Shh. Listen. *(nothing)* That's the 4:15 to Humble Pie. Late.
- **High honor:** You listened. You heard it, didn't you? Nobody hears it. *(beat)* Your trains run better this year. I can hear it. They sound happier.
- **Low honor:** Your trains sound guilty. All of them. I hear it in the rails.

**349. Lum Varney** (`chr_lum`) · fox hunter with a pack of hounds named after virtues · voice: hound-voice, booming, sentimental · first: open world
*Hunts foxes at night with eleven hounds named Temperate, Faithful, Prudent and the like, none of whom live up to it.*
- **Greeting:** That's Faithful baying. He's lost. Faithful's always lost.
- **High honor:** Prudent likes you. Prudent likes nobody. Come out with us tonight. We never catch anything. That's the point.
- **Low honor:** Valiant's going to chase you. He's never chased anything. He'll make an exception.

**350. Miss Marit Kessel** (`chr_marit`) · resident engineer of the new Second Thoughts branch line · voice: crisp, practical, delighted by gradients · first: ep_second_thoughts
*Surveyed and built the branch line up the hollow in eleven months, around every porch whose owner changed their mind.*
- **Greeting:** Mind the cutting. It's new. Everything here's new except the opinions.
- **High honor:** You asked what the ruling gradient is. Nobody asks that. One in forty-four. I'm very proud of it.
- **Low honor:** If you're here to rob my line, the payroll comes Fridays and I'll be standing on it.
- **Trust:** *(Cousin / People's Line)* Miss Harrowgate reads every one of my reports. Every one. She sends them back with notes. *(beat)* Nobody's ever read my reports. *(Chairman)* The Chairman signed my reports without reading them. Then he came back and read them. That was nice.

**351. Burgess Lunsford** (`chr_burgess`) · trapper of the ridges · voice: low, wary, laughs at his own silence · first: open world
*Runs a trap line across three ridges and talks to people about once a fortnight, which he considers plenty.*
- **Greeting:** *(long pause)* ...Evening. That's my talking for the week.
- **High honor:** You walked my line and sprang nothing. Careful man. *(beat)* That's two weeks' talking. Go on, before I say more.
- **Low honor:** You sprang my traps. All of them. I'll know your boots anywhere now.

**352. Lydia Walkingstick** (`chr_lydia`) · Cherokee basket maker on the ridges, sells at the crossroads · voice: patient, dry, precise about cane · first: open world
*Weaves river-cane baskets in her grandmother's patterns and knows exactly which creek the railroad dammed to make the cane scarce.*
- **Greeting:** River cane. Double-weave. Takes a month. Costs what it costs.
- **High honor:** You asked where the cane grows. It used to grow on Long Creek. Your company dammed Long Creek. *(beat)* You wrote that down. Nobody writes it down.
- **Low honor:** Not for sale to you. I'll sell it to your horse.
- **Trust:** *(after the reveal, any ending except Chairman low honor)* A letter came. The Long Creek dam's to be opened at planting season. Signed with a name I didn't expect. *(she gives him a small basket; played straight)*
---

## Canon additions and hand-offs

**New places (house naming style, bible 5.1 and 9).**
- *Grand Terminus districts:* Sufficient Basin (canal docks), Middling Market, the Boulevard Line (electric
  trams on the Grand Boulevard), Tracklayers' Row, the Harbour Ward, Ample Heights (with Plenty Street and the
  Railway Club), Inkwell Lane, the Fourth Precinct ("the Quiet Fourth"), the Gaslight Parade, the Merchants'
  Quarter, Cathedral Square and the Cathedral of the Patient Heart (where Cash was christened).
- *City businesses:* the Moderate Thirst (the gang's city local), the Gilded Lily, the Spike & Maul, the Long
  Table noodle house, the Regent Playhouse, Feather's Palace of Varieties, Bastable's Emporium, Kastner's
  (master gunsmith), the Basin Soup Kitchen. Papers: *The Penny Complaint* and *The Tracklayers' Weekly*
  (alongside the canon *Clarion*). The Regent's hit play is *The Missing Heir; or, Forty Millions Unclaimed*.
- *Delta outskirts:* Good Intentions (H.T. mill town, "We meant well.") and Still Afloat (levee village, "So far.").
- *Mudcat Bayou:* the Gator's Patience saloon and Doucet's store (Crawdad Landing), Barely Above ("Dry,
  mostly."), Low Expectations ("You won't be disappointed."), the Sulking Cypress chapel, and the name of the
  sunken paddle steamer in `ch6_settling_accounts`: the *Bountiful*.
- *The Scorch:* the Last Drop saloon (Last Resort), Slim Chance ("Worth a try."), Could Be Worse ("It
  could."), Fair Warning ("You've been told.").
- *Hickory Hollows:* the Change of Mind saloon and Hesitation House inn (Second Thoughts), Half a Mind coal
  camp of the H.T. Coal Company ("We're of two minds about it."), Change of Heart ("We've reconsidered."),
  Neither Here Nor There crossroads ("You're halfway.").
- *Chairman ending only:* the Harrowgate Railway Police, which replaces Ironside after the Convention.

**Names given to roles that plot.md leaves unnamed** (mission writers: use, or rename here and in your
script; nothing else depends on the names):
| Role in plot.md | Named here |
|---|---|
| Union Terminal announcer, "an heir on the line" (`ch7_union_terminal`) | Evander Clewes (`chr_evander`) |
| Spa attendant, "a degree too warm" (`ch5_taking_the_waters`) | Thelwell Gorringe (`chr_thelwell`) |
| Railway Club schoolfriend, "You look awful" (`ch7_the_velvet_hand`) | Barrington "Bunty" Coke-Wetherell (`chr_bunty`) |
| Velvet Hand pickpocket who lifts Pip's slingshot (`ch7_the_big_city`) | Linnet Swales (`chr_linnet`) |
| Master gunsmith, tier 3 upgrades (`ch7_the_big_city`) | Lothar Kastner (`chr_lothar`) |
| Tram driver Ironside threaten (`ch7_terminus_by_night`) | Kasimir Dudek (`chr_kasimir`) |
| Crawfish buyer who pays the forty cents (`ch6_crawdad_landing`) | Delphin Arceneaux (`chr_delphin`) |
| Keeper of the church box (`ch6_crawdad_landing` choice) | Father Rémy Ancelet (`chr_remy`) |
| Telegraph office Virgil uses (`ch5_dynamite_run`) | Orlando Vetch (`chr_orlando`) |
| Cash's secretary, Chairman-ending giver (`ep_second_thoughts`) | Everard Pocock (`chr_everard_pocock`) |
| Pilot who leads Ironside to Stiltwater (`ch6_stiltwater`) | Dewitt Snell (`chr_dewitt`) |

Deliberately **left unnamed** for the Ch5 and Ch7 mission writers: the Last Resort bank manager who faints
with joy, the spa manager, the Sloane & Sons tailor, and the other Velvet Hand members.

**Small facts this file asserts** (none contradict canon; flag if a mission script disagrees):
- Bishop Godfrey Amberley christened Cornelius in 1863 at the Cathedral of the Patient Heart; the seven
  directors of the Board were his godparents. The baby bit the bishop's stole.
- Honoria rode as a circus equestrienne with Madame Rosina Delacorte in 1859 (fits `chr_honoria`'s secret).
- Cash left a small trunk on platform two of Union Terminal on the night he ran (May 1887); it is still in
  Lost Property. His heirloom watch is engraved "C.P.H. IV, on his Confirmation". Kastner's made his revolver
  frame for his twenty-first (1884); the crest was filed off later (consistent with `chr_cash`).
- Biscuit's registered breeding is "out of Harrowgate's Grace, by Sovereign Debt" (horse agent: confirm or
  replace).
- Virgil's sale was wired from Last Resort; copies survive in Orlando Vetch's office and in the H.T. wire
  room in Grand Terminus (Beulah Strand). Text: "PLAN SOLD STOP SPA TUNNELS STOP SEND PAYMENT STOP".
- A dormant account "C.P.H. IV" exists at the Savings & Trust head office as well as the Last Resort vault.
- Honoria's letters "c/o Any Post Office" pile up at Crawdad Landing (14) and Second Thoughts.

**New flags and small activities for systems** (all optional): `virgil_receipt` (Comfort Okonjo),
`backpay_filing` (Oi-Lin's suit, `ch7_the_courthouse`), `can_wash_shirt` (Élodie Arnaud, read by
`ch6_rain_check`), Mattie Fisk's school fees ($30), buying the pit mule Lantern ($15), soup-kitchen ladling,
buying up the *Clarion* stack ($1), Cosimo's portrait ($200), the Basin berthing fee. Trust micro-deltas
via townsfolk are capped at +3 per region per chapter so the big beats stay big.

**Label note.** This file adds a `Gang:` line type (flavour with a named gang member present, no meter
effect) alongside `Cover:` and `Trust:`. Cover lines respect bible 6.1: strangers only cost Cover when a gang
member is in earshot, and the agency never blows Cover.

---

## Named characters introduced

| id | Name | Role | Region / location | Voice note | First appears |
|---|---|---|---|---|---|
| `chr_philomel` | Philomel Vantassel | harbourmistress of Sufficient Basin | Gilded Delta / Grand Terminus: Sufficient Basin | speaks only through a brass speaking trumpet, even indoors | ch7_the_big_city |
| `chr_cormac_delahunt` | Cormac Delahunt | longshoreman and union talker | Gilded Delta / Grand Terminus: Sufficient Basin | every sentence becomes a speech, every speech ends at lunch | ch7_the_big_city |
| `chr_gudrun` | Gudrun Ekdahl | ship chandler, sells rope, lamp oil and silence | Gilded Delta / Grand Terminus: Sufficient Basin | slow, says what she means with knots | ch7_the_big_city |
| `chr_extra` | Ludvig "Extra" Ekdahl | newsboy, Gudrun's son, 11 | Gilded Delta / Grand Terminus: Sufficient Basin | everything at full volume, headlines slightly wrong | ch7_the_big_city |
| `chr_obed` | Obed Marrish | keeper of the fog bell on the breakwater | Gilded Delta / Grand Terminus: Sufficient Basin | speaks between bell strokes | open world |
| `chr_jerusha` | Captain Jerusha Pennock | master of the cargo steamer *Moderate Success* | Gilded Delta / Grand Terminus: Sufficient Basin | brisk, nautical, optimistic about everything except Tuesdays | open world |
| `chr_wendell` | Wendell Plumtree | H.T. customs and tariff officer | Gilded Delta / Grand Terminus: Sufficient Basin | officious, declares things | ch7_the_big_city |
| `chr_dorinda` | Dorinda Quarles | rope-walk spinner | Gilded Delta / Grand Terminus: Sufficient Basin | low, certain, twists hemp as she talks | open world |
| `chr_otho` | Otho Twelvetrees | rat-catcher of the Basin, partner to a ferret named Mrs. Pettigrew | Gilded Delta / Grand Terminus: Sufficient Basin | proud of her work, takes the credit | open world |
| `chr_lysander_mote` | Lysander Mote | dockside philosopher, sits on Bollard 14 | Gilded Delta / Grand Terminus: Sufficient Basin | unhurried, rates everything out of ten | open world |
| `chr_comfort` | Comfort Okonjo | freight clerk at the H.T. Basin freight office | Gilded Delta / Grand Terminus: Sufficient Basin | precise, dry, never looks up from the ledger | ch7_the_big_city |
| `chr_barnabas` | Barnabas Twine | the Pelican Man | Gilded Delta / Grand Terminus: Sufficient Basin | affectionate about birds, vague about property | open world |
| `chr_amarantha` | Mother Amarantha Lusk | runs the Basin Soup Kitchen | Gilded Delta / Grand Terminus: Sufficient Basin | kind, commanding, never asks twice | open world |
| `chr_oona` | Oona Garrity | fishmonger, "Queen of the Redfish" | Gilded Delta / Grand Terminus: Middling Market | loud, warm, merciless | ch7_the_big_city |
| `chr_cato` | Cato Ferrand | oysterman | Gilded Delta / Grand Terminus: Middling Market | calm, quick hands, counts in his sleep | open world |
| `chr_bathsheba` | Widow Bathsheba Nunn | eel seller | Gilded Delta / Grand Terminus: Middling Market | grandmotherly about eels | open world |
| `chr_mordecai_pell` | Mordecai Pell | market auctioneer | Gilded Delta / Grand Terminus: Middling Market | so loud the pelicans fall silent | open world |
| `chr_dulcie` | Dulcie Fenn | ice delivery girl, 14 | Gilded Delta / Grand Terminus: Middling Market | breathless, proud | open world |
| `chr_reuel` | Inspector Reuel Smallwood | market inspector of weights and freshness | Gilded Delta / Grand Terminus: Middling Market | sniffs before he speaks | ch7_the_big_city |
| `chr_achille_broussard` | Achille Broussard | crab seller | Gilded Delta / Grand Terminus: Middling Market | always mid-chase | open world |
| `chr_benedetta` | Benedetta Russo | runs the coffee stall at the market gate | Gilded Delta / Grand Terminus: Middling Market | impatient, affectionate, never stops pouring | open world |
| `chr_ozias_merriweather` | Conductor Ozias Merriweather | conductor of the Number 4 Boulevard car | Gilded Delta / Grand Terminus: The Boulevard Line | announces stops with grave ceremony, including stops that don't exist | ch7_the_big_city |
| `chr_kasimir` | Kasimir Dudek | motorman (driver) of the Number 4 car | Gilded Delta / Grand Terminus: The Boulevard Line | nervous, devout about the controller handle | ch7_the_big_city |
| `chr_linnet` | Linnet Swales | pickpocket of the Boulevard Line, junior member of the Velvet Hand | Gilded Delta / Grand Terminus: The Boulevard Line | sweet, quick, already gone | ch7_the_big_city |
| `chr_wolcott` | Inspector Wolcott Thrale | Boulevard Line ticket inspector | Gilded Delta / Grand Terminus: The Boulevard Line | holds every ticket to a magnifying glass | open world |
| `chr_violetta` | Violetta Mancuso | flower seller, rides the trams all day | Gilded Delta / Grand Terminus: The Boulevard Line | sing-song, pins first, prices later | open world |
| `chr_columbine_abbott` | Miss Columbine Abbott | ticket clerk at the Boulevard depot | Gilded Delta / Grand Terminus: The Boulevard Line | answers every question with a page number | open world |
| `chr_sotirios` | Sotirios Kallas | overhead-wire lineman for the electric trams | Gilded Delta / Grand Terminus: The Boulevard Line | genuinely frightened of electricity, explains it wrongly with confidence | open world |
| `chr_peleg` | Peleg Ashby | sandwich-board man for the bookmakers | Gilded Delta / Grand Terminus: The Boulevard Line | chants the odds | ch7_the_big_city |
| `chr_shiuming` | Kwan Shiu-Ming | retired track foreman, keeper of the Row's benevolent association hall | Gilded Delta / Grand Terminus: Tracklayers' Row | dry, patient, quietly funny; lets silences work | ch7_the_big_city |
| `chr_oilin` | Kwan Oi-Lin | law clerk, studying for the bar at night; Shiu-Ming's granddaughter | Gilded Delta / Grand Terminus: Tracklayers' Row | crisp, amused, devastatingly prepared | ch7_the_big_city |
| `chr_siuwan` | Lam Siu-Wan | owner of the Long Table noodle house | Gilded Delta / Grand Terminus: Tracklayers' Row | never sits, never forgets an order | open world |
| `chr_nuala` | Nuala Keogh | boarding-house keeper, widow of a track-gang ganger | Gilded Delta / Grand Terminus: Tracklayers' Row | strict, fast, rules recited like scripture | open world |
| `chr_solomon_ashworth` | Solomon Ashworth | retired H.T. sleeping-car porter, twenty-two years on the family car | Gilded Delta / Grand Terminus: Tracklayers' Row | impeccable, unhurried, the most dignified man in the city | ch7_the_big_city |
| `chr_raffaele` | Raffaele Conte | stonemason and carver | Gilded Delta / Grand Terminus: Tracklayers' Row | passionate, offended by bad stone | open world |
| `chr_refugio` | Doña Refugio Alcalá | runs a tortillería and the Row's lending circle | Gilded Delta / Grand Terminus: Tracklayers' Row | warm, exact, keeps accounts in her head | open world |
| `chr_waikuen` | Ho Wai-Kuen | teacher at the Row's evening school | Gilded Delta / Grand Terminus: Tracklayers' Row | sharp, patient, very funny, marks everything | open world |
| `chr_kafai` | Chiu Ka-Fai | messenger boy, 10, fastest runner in the city | Gilded Delta / Grand Terminus: Tracklayers' Row | haggles like a banker | ch7_the_big_city |
| `chr_sauying` | Dr. Fung Sau-Ying | physician and licensed pharmacist | Gilded Delta / Grand Terminus: Tracklayers' Row | brisk, unshockable, tired of being asked for miracles | ch7_the_big_city |
| `chr_chiyuen` | Mak Chi-Yuen | printer and editor of *The Tracklayers' Weekly* (English and Chinese) | Gilded Delta / Grand Terminus: Tracklayers' Row | ink to the elbows, delighted by facts | ch7_the_big_city |
| `chr_malachy` | Malachy Sheedy | retired H.T. powder man, deaf from blasting | Gilded Delta / Grand Terminus: Tracklayers' Row | shouts everything, misses half | open world |
| `chr_zipporah` | Mother Zipporah Hale | leads the Bethel choir on the Row | Gilded Delta / Grand Terminus: Tracklayers' Row | deep, slow, has never needed to raise it | open world |
| `chr_joaquim` | Joaquim Faria | owner of the fishing boat *Saint and Sardine* | Gilded Delta / Grand Terminus: The Harbour Ward | cheerful, credits everyone but himself | open world |
| `chr_teodoro` | Teodoro Lacson | ship's carpenter turned furniture maker | Gilded Delta / Grand Terminus: The Harbour Ward | proud, quiet, offended by creaks | open world |
| `chr_garbine` | Garbiñe Arrieta | Basque boarding-house keeper | Gilded Delta / Grand Terminus: The Harbour Ward | commands in sequence | open world |
| `chr_kyriakos` | Kyriakos Doukas | keeps the Ward coffee house | Gilded Delta / Grand Terminus: The Harbour Ward | theatrical loser at backgammon | open world |
| `chr_hirsch` | Hirsch Liebmann | watchmaker and jeweller's repairer | Gilded Delta / Grand Terminus: The Harbour Ward | precise, kind, reads objects like letters | ch7_the_big_city |
| `chr_leonora_abad` | Leonora Abad | chart maker, runs a map shop | Gilded Delta / Grand Terminus: The Harbour Ward | brisk, takes errors personally | ch7_the_big_city |
| `chr_anatole` | Anatole Desrosiers | harbour pilot, brings ships over the bar | Gilded Delta / Grand Terminus: The Harbour Ward | grand, maritime, claims the sandbar as his estate | open world |
| `chr_bellamira` | Mrs. Bellamira Dunstan-Hythe | chair of the Exposition Ladies' Floral Committee | Gilded Delta / Grand Terminus: Ample Heights | campaign general of centrepieces | ch7_the_big_city |
| `chr_persephone` | Miss Persephone Dunstan-Hythe | debutante, would-be balloonist | Gilded Delta / Grand Terminus: Ample Heights | brisk, bored with men, delighted by weather | ch7_the_velvet_hand |
| `chr_bunty` | Barrington "Bunty" Coke-Wetherell | Railway Club member, Cash's schoolfellow | Gilded Delta / Grand Terminus: Ample Heights | laughs a second late and too loud | ch7_the_velvet_hand |
| `chr_eudora` | Dowager Mrs. Eudora Pellingham | the oldest hostess on the Heights | Gilded Delta / Grand Terminus: Ample Heights | remembers everybody's worst moment and serves it at dinner | ch7_the_velvet_hand |
| `chr_quentin_fairweatherroyle` | Mr. Quentin Fairweather-Royle | dandy, self-appointed rival | Gilded Delta / Grand Terminus: Ample Heights | wounded elegance | ch7_the_big_city |
| `chr_emeric` | Mr. Emeric Szántó | jeweller on Plenty Street | Gilded Delta / Grand Terminus: Ample Heights | appraises everything aloud in dollars | ch7_the_big_city |
| `chr_cosimo` | Cosimo Brightwater | society portrait painter | Gilded Delta / Grand Terminus: Ample Heights | dreamy, reverent about faces | ch7_the_big_city |
| `chr_pemberton` | Mr. Pemberton Hyde | doorman of the Railway Club | Gilded Delta / Grand Terminus: Ample Heights | a wall in a frock coat | ch7_the_velvet_hand |
| `chr_iolanthe` | Madame Iolanthe Dufresne | perfumer | Gilded Delta / Grand Terminus: Ample Heights | names everyone's scent before their face | open world |
| `chr_tryphena` | Miss Tryphena Lockyer | chief informant to the *Clarion* society page | Gilded Delta / Grand Terminus: Ample Heights | whispers loudly | ch7_the_big_city |
| `chr_octavia_rountree` | Mrs. Octavia Rountree | suffragist, organising a march past the Convention | Gilded Delta / Grand Terminus: Ample Heights | crisp, unflappable, owns several megaphones | ch7_the_big_city |
| `chr_erskine` | Mr. Erskine Tolliver, Esq. | solicitor to the Harrowgate family | Gilded Delta / Grand Terminus: Ample Heights | hedged, sub-claused | ch7_mother |
| `chr_adelheid` | Lady Adelheid Moncrieff-Tull | breeder of carriage horses on the Heights | Gilded Delta / Grand Terminus: Ample Heights | talks about horses like dynasties | open world |
| `chr_agneta` | Mrs. Agneta Breck | housekeeper of the townhouse | Gilded Delta / Grand Terminus: The Harrowgate Townhouse | iron and starch, softens only in private | ch7_mother |
| `chr_margery` | Mrs. Margery Tolley | cook at the townhouse | Gilded Delta / Grand Terminus: The Harrowgate Townhouse | feeds while scolding, rhymes with Dee without knowing it | ch7_mother |
| `chr_jonas` | Jonas Pettifer | second footman, 19 | Gilded Delta / Grand Terminus: The Harrowgate Townhouse | thrilled, whispering, reads dime novels under the stairs | ch7_mother |
| `chr_hezekiah_mould` | Hezekiah Mould | groom of the townhouse stables | Gilded Delta / Grand Terminus: The Harrowgate Townhouse | horses first, people a distant second | ch7_mother |
| `chr_aurelie` | Miss Aurélie Gascoigne | Mrs. Harrowgate's lady's maid | Gilded Delta / Grand Terminus: The Harrowgate Townhouse | soft, exact, conspiratorial | ch7_mother |
| `chr_zillah_marchmont` | Miss Zillah Marchmont | *Clarion* reporter on the missing-heir beat | Gilded Delta / Grand Terminus: Inkwell Lane | rapid, breathless, invents subheadings mid-sentence | ch7_the_big_city |
| `chr_royston` | Mr. Royston Pickering-Drake | editor-in-chief of the *Terminus Clarion* | Gilded Delta / Grand Terminus: Inkwell Lane | sleek, prints what he's told, calls it judgement | ch7_the_big_city |
| `chr_fenwick` | Fenwick Tarr | *Clarion* typesetter | Gilded Delta / Grand Terminus: Inkwell Lane | reads everything backwards, fluently, and quietly fixes the truth | open world |
| `chr_maude_ostrander` | Mrs. Maude Ostrander | editor of *The Penny Complaint* | Gilded Delta / Grand Terminus: Inkwell Lane | gleeful, outraged, every sentence an exclamation | ch7_the_big_city |
| `chr_caspar` | Caspar Whitlock | *Clarion* staff sketch artist | Gilded Delta / Grand Terminus: Inkwell Lane | apologetic, artistic, sees too much | ch7_the_big_city |
| `chr_hannibal` | Mr. Hannibal Crisp | *Clarion* war correspondent, without a war | Gilded Delta / Grand Terminus: Inkwell Lane | dispatches from the front, spoken aloud | open world |
| `chr_verity_plashet` | Mrs. Verity Plashet | writes every letter on the *Clarion* letters page, under forty names | Gilded Delta / Grand Terminus: Inkwell Lane | twelve different voices, one opinion each | open world |
| `chr_deadline` | Alonzo "Deadline" Figgis | copy boy, 15, aspiring reporter | Gilded Delta / Grand Terminus: Inkwell Lane | always running, talks in leads | ch7_the_big_city |
| `chr_urania` | Madame Urania Pugh | horoscope writer for *The Penny Complaint* | Gilded Delta / Grand Terminus: Inkwell Lane | mystic, specific, often right by accident | open world |
| `chr_beulah` | Miss Beulah Strand | chief operator, H.T. Telegraph Company wire room | Gilded Delta / Grand Terminus: Inkwell Lane | taps her fingers while she talks; hears everything twice | ch7_the_big_city |
| `chr_bartram` | Captain Bartram Kell | captain of the Fourth Precinct | Gilded Delta / Grand Terminus: The Law | exhausted, procedural, tired of everyone's private police | ch7_the_big_city |
| `chr_minerva` | Sergeant Minerva Spratt | front desk sergeant, Fourth Precinct | Gilded Delta / Grand Terminus: The Law | flat, writes down everything including you | ch7_the_big_city |
| `chr_padraig` | Officer Padraig Rourke | beat officer, the Basin and the Row | Gilded Delta / Grand Terminus: The Law | easy, decent, knows every name on his beat | open world |
| `chr_ansgar` | Officer Ansgar Holm | mounted officer on a horse named Dumpling | Gilded Delta / Grand Terminus: The Law | earnest, defers to the horse | open world |
| `chr_lucretia` | Detective Lucretia Voss | Metropolitan Police detective | Gilded Delta / Grand Terminus: The Law | cold, precise, deeply irritated by Plunkett's manners | ch7_the_big_city |
| `chr_fenton_small` | Officer Fenton Small | probationary constable | Gilded Delta / Grand Terminus: The Law | reads procedure aloud from a card | open world |
| `chr_halina` | Officer Halina Sobczak | harbour police, rows a patrol skiff | Gilded Delta / Grand Terminus: The Law | terse, sees everything from the water | open world |
| `chr_ptolemy_grubb` | Mr. Ptolemy Grubb | clerk of the Territory Courthouse | Gilded Delta / Grand Terminus: The Law | stamps punctuate his sentences | ch7_the_courthouse |
| `chr_magnus` | Bailiff Magnus Thorvaldsen | bailiff of Courtroom One | Gilded Delta / Grand Terminus: The Law | enormous, soft, says "please" before every tackle | ch7_the_courthouse |
| `chr_verbena` | Miss Verbena Lisk | court stenographer | Gilded Delta / Grand Terminus: The Law | never looks up; repeats the last thing said in a monotone | ch7_the_courthouse |
| `chr_tertius_bloom` | Mr. Tertius Bloom | court-appointed counsel for "Cash Calloway, in absentia" | Gilded Delta / Grand Terminus: The Law | eager, unprepared, delighted to have a client | ch7_the_courthouse |
| `chr_florizel` | Mr. Florizel Ashgrove | matinee idol, plays the Heir in *The Missing Heir* | Gilded Delta / Grand Terminus: The Gaslight Parade | projects to the back row, even one to one | ch7_the_big_city |
| `chr_zdenka` | Madame Zdenka Horváth | prima donna of the Imperial Opera House (until it shut) | Gilded Delta / Grand Terminus: The Gaslight Parade | sings when she's angry, which is often | ch7_the_velvet_hand |
| `chr_emlyn` | Mr. Emlyn Rhys-Bevan | stage manager of the Regent Playhouse | Gilded Delta / Grand Terminus: The Gaslight Parade | calls cues for everything, including life | open world |
| `chr_jessamine` | Miss Jessamine Holt | understudy for every role at the Regent | Gilded Delta / Grand Terminus: The Gaslight Parade | ready, eager, slightly sinister | open world |
| `chr_sylvester_quayle` | Mr. Sylvester Quayle | theatre critic of the *Clarion* | Gilded Delta / Grand Terminus: The Gaslight Parade | reviews everything, including the conversation | ch7_the_big_city |
| `chr_antonia` | Mrs. Antonia Grieve | costume mistress at the Regent | Gilded Delta / Grand Terminus: The Gaslight Parade | pins in mouth, speaks around them | ch7_the_big_city |
| `chr_saul_feather` | Mr. Saul Feather | proprietor of Feather's Palace of Varieties | Gilded Delta / Grand Terminus: The Gaslight Parade | barker's patter, warm heart | open world |
| `chr_thyra` | Miss Thyra Olsen | strongwoman at Feather's Palace | Gilded Delta / Grand Terminus: The Gaslight Parade | gentle, deliberate, lifts things while talking | open world |
| `chr_osgood_zoltan` | The Inexplicable Zoltan (Osgood Pim) | stage magician at Feather's | Gilded Delta / Grand Terminus: The Gaslight Parade | mysterious until he drops something | open world |
| `chr_lisette` | Miss Lisette Marrow | ballad singer at Feather's | Gilded Delta / Grand Terminus: The Gaslight Parade | sings sad, speaks cheerful | open world |
| `chr_siobhan` | Mrs. Siobhan Darragh | owner of the Moderate Thirst, the gang's city local near the Basin | Gilded Delta / Grand Terminus: Saloons and Taverns | fast, motherly, armed | ch7_the_big_city |
| `chr_ulric` | Ulric Fane | faro dealer at the Gilded Lily, Ample Heights' gambling saloon | Gilded Delta / Grand Terminus: Saloons and Taverns | velvet, slow, dangerous | ch7_the_velvet_hand |
| `chr_gently` | Brutus "Gently" Okoro | bouncer at the Gilded Lily | Gilded Delta / Grand Terminus: Saloons and Taverns | soft, polite, unstoppable | ch7_the_velvet_hand |
| `chr_kit` | Mrs. Kathleen "Kit" Mulvaney | keeper of the Spike & Maul, a railway workers' tavern | Gilded Delta / Grand Terminus: Saloons and Taverns | union hall speeches over a beer tap | open world |
| `chr_charity` | Miss Charity Waddell | temperance crusader, stationed outside every saloon in turn | Gilded Delta / Grand Terminus: Saloons and Taverns | hymn-singing, relentless, cheerfully doomed | open world |
| `chr_hippolyte` | Monsieur Hippolyte Rance | wine merchant to the Heights | Gilded Delta / Grand Terminus: Saloons and Taverns | rapturous, tastes the air | open world |
| `chr_kiss` | Nathaniel "Kiss" Varley | billiards hustler at the Moderate Thirst | Gilded Delta / Grand Terminus: Saloons and Taverns | lazy, charming, never misses | open world |
| `chr_tirzah` | Mrs. Tirzah Crouch | cloakroom attendant at the Railway Club for fifty-one years | Gilded Delta / Grand Terminus: Saloons and Taverns | ancient, unhurried, misses nothing | ch7_the_velvet_hand |
| `chr_cleophas` | Cleophas Dunbar | pianist at the Moderate Thirst | Gilded Delta / Grand Terminus: Saloons and Taverns | plays more than he talks; talks in tempo markings | open world |
| `chr_evander` | Mr. Evander Clewes | station announcer, Union Terminal | Gilded Delta / Grand Terminus: Union Terminal | calm as a millpond through a speaking tube, whatever is happening | ch7_the_big_city |
| `chr_cuthred` | Stationmaster Cuthred Ames | stationmaster of Union Terminal | Gilded Delta / Grand Terminus: Union Terminal | pocket watch in hand, speaks in minutes | ch7_union_terminal |
| `chr_balthazar` | Mr. Balthazar Gubbins | keeper of the concourse clock | Gilded Delta / Grand Terminus: Union Terminal | lives inside the clock, speaks through the face | ch7_union_terminal |
| `chr_jarvis` | Jarvis Tolbert | redcap porter, Union Terminal | Gilded Delta / Grand Terminus: Union Terminal | quick, dry, tells you which trunk is yours before you say | ch7_the_big_city |
| `chr_rollie` | Rollie Banks | bootblack, 12, at the Terminal steps | Gilded Delta / Grand Terminus: Union Terminal | rapid patter, reads boots like a scout | ch7_the_big_city |
| `chr_dunstan_pye` | Mr. Dunstan Pye | clerk of the Lost Property Office | Gilded Delta / Grand Terminus: Union Terminal | mournful custodian of the forgotten | ch7_the_big_city |
| `chr_mavis` | Mavis Kettering | waitress at the Terminal lunch counter | Gilded Delta / Grand Terminus: Union Terminal | pencil behind the ear, coffee in every hand | open world |
| `chr_ewart` | Signalman Ewart Blythe | signalman in the Terminal tower | Gilded Delta / Grand Terminus: Union Terminal | levers before words | ch7_union_terminal |
| `chr_philander` | Director Philander Goodbody | Director of the Exposition | Gilded Delta / Grand Terminus: The Exposition | reads from the official programme as if it were scripture | ch7_the_big_city |
| `chr_agathe` | Mrs. Agathe Stromberg | engineer of the display turntable and the exhibition spur | Gilded Delta / Grand Terminus: The Exposition | practical, cross, entirely right | ch7_roll_call |
| `chr_aurelius` | Professor Aurelius Swink | exhibitor: the Patent Self-Tying Cravat | Gilded Delta / Grand Terminus: The Exposition | wildly optimistic about his own invention | ch7_the_big_city |
| `chr_esther` | Mrs. Esther Kolb | exhibitor: the Pneumatic Letter Express | Gilded Delta / Grand Terminus: The Exposition | brisk, mechanical, proud | ch7_the_big_city |
| `chr_japheth` | Mr. Japheth Lumm | exhibitor: the Moving Pavement | Gilded Delta / Grand Terminus: The Exposition | defensive, enthusiastic | open world |
| `chr_dagny` | Miss Dagny Lund | exhibitor: the Lund Steam Thresher, from Humble Pie | Gilded Delta / Grand Terminus: The Exposition | plain, practical, unimpressed by the Exposition | ch7_the_big_city |
| `chr_fortunato` | Mr. Fortunato Gallo | head waiter of the Convention banquet | Gilded Delta / Grand Terminus: The Exposition | ceremonial, unhurried, sees every fork | ch7_the_big_city |
| `chr_valdemar` | Mr. Valdemar Krog | ice sculptor | Gilded Delta / Grand Terminus: The Exposition | urgent, fatalistic about melting | ch7_the_big_city |
| `chr_pomona` | Miss Pomona Treacher | confectioner, sugar-work artist | Gilded Delta / Grand Terminus: The Exposition | whisper-quiet, steady-handed, deadly serious about sugar | ch7_the_big_city |
| `chr_lot` | Lot Hargraves | Exposition lamplighter | Gilded Delta / Grand Terminus: The Exposition | slow, gentle, measures the evening in lamps | open world |
| `chr_dorran` | Dorran Brack | Ironside guard posted at the Exposition gates | Gilded Delta / Grand Terminus: The Exposition | flat, venal, bored | ch7_the_big_city |
| `chr_ludovica` | Signora Ludovica Ferraz | fireworks master of the Exposition | Gilded Delta / Grand Terminus: The Exposition | lyrical about explosions | ch7_terminus_by_night |
| `chr_leander_hobbs` | Mr. Leander Hobbs | herald of the Convention | Gilded Delta / Grand Terminus: The Exposition | booming, ceremonial, pronounces every railroad's full legal name | ch7_roll_call |
| `chr_ogden` | Mr. Ogden Treadway | delegate of the Pumpkin Valley & Atlantic, the smallest railroad at the Convention (eleven miles) | Gilded Delta / Grand Terminus: The Exposition | proud, provincial, thrilled to be here | ch7_the_big_city |
| `chr_ruthanne` | Mrs. Ruthanne Beasley | President of the Coastal Narrow Gauge, the only woman delegate | Gilded Delta / Grand Terminus: The Exposition | dry, sharp, done with the Board | ch7_the_big_city |
| `chr_lothar` | Mr. Lothar Kastner | master gunsmith of Grand Terminus (tier 3 upgrades) | Gilded Delta / Grand Terminus: The Merchants' Quarter and Cathedral Square | exact, reverent about metal, never in a hurry | ch7_the_big_city |
| `chr_signy` | Miss Signy Kastner | engraver, Lothar's daughter and heir to the bench | Gilded Delta / Grand Terminus: The Merchants' Quarter and Cathedral Square | quick, bright, a little reckless | ch7_the_big_city |
| `chr_adah` | Mrs. Adah Quickly | bookmaker on Cathedral Square | Gilded Delta / Grand Terminus: The Merchants' Quarter and Cathedral Square | prim, crisp, a chalkboard in her soul | ch7_the_big_city |
| `chr_godfrey_amberley` | Bishop Godfrey Amberley | Bishop of the Cathedral of the Patient Heart | Gilded Delta / Grand Terminus: The Merchants' Quarter and Cathedral Square | warm, old, remembers every baby he's held | ch7_the_big_city |
| `chr_ivo` | Mr. Ivo Tench | verger of the Cathedral, keeper of the registers | Gilded Delta / Grand Terminus: The Merchants' Quarter and Cathedral Square | dust and whisper | ch7_the_big_city |
| `chr_gerrit` | Mr. Gerrit Van Ness | pawnbroker in the Merchants' Quarter | Gilded Delta / Grand Terminus: The Merchants' Quarter and Cathedral Square | weary, fair, values everything twice | open world |
| `chr_odile_fournier` | Madame Odile Fournier | milliner and hatter | Gilded Delta / Grand Terminus: The Merchants' Quarter and Cathedral Square | judges you from the brim down | open world |
| `chr_arno` | Mr. Arno Wexley | bootmaker | Gilded Delta / Grand Terminus: The Merchants' Quarter and Cathedral Square | mournful about leather | ch7_the_big_city |
| `chr_edmund_lark` | Mr. Edmund Lark | floorwalker at Bastable's Emporium, the city's department store | Gilded Delta / Grand Terminus: The Merchants' Quarter and Cathedral Square | obsequious, swift, eyes on your hands | open world |
| `chr_clarabel` | Miss Clarabel Tate | teller, head office of the Harrowgate Savings & Trust | Gilded Delta / Grand Terminus: The Merchants' Quarter and Cathedral Square | fast, precise, afraid of her own ledger | ch7_the_big_city |
| `chr_hollister` | Mr. Hollister Brigg | superintendent of the Good Intentions Mill | Gilded Delta / Delta outskirts: Good Intentions | pious about productivity | open world |
| `chr_rhoda_pennington` | Rhoda Pennington | spinner and organiser of the mill girls | Gilded Delta / Delta outskirts: Good Intentions | hoarse from shouting over looms | open world |
| `chr_amity` | Reverend Amity Coles | pastor of Good Intentions Chapel | Gilded Delta / Delta outskirts: Good Intentions | gentle, ironic, has seen too many good intentions | open world |
| `chr_bertil` | Dr. Bertil Nyquist | company doctor at the mill | Gilded Delta / Delta outskirts: Good Intentions | overworked, blunt, secretly on the workers' side | open world |
| `chr_mattie` | Mattie Fisk | doffer at the mill, 12 | Gilded Delta / Delta outskirts: Good Intentions | tired, sharp, wants school more than anything | open world |
| `chr_eamon` | Eamon Tully | keeper of the mill-race lock | Gilded Delta / Delta outskirts: Good Intentions | unhurried, fishes while he talks | open world |
| `chr_clarence` | Clarence Pruitt | keeper of the Good Intentions company store | Gilded Delta / Delta outskirts: Good Intentions | apologetic, trapped, decent | open world |
| `chr_josephus` | Captain Josephus Baptiste | captain of the levee crew | Gilded Delta / Delta outskirts: Still Afloat | measured, river-wise, reads the water like a ledger | open world |
| `chr_odette_lavalle` | Mama Odette Lavalle | midwife and herbalist of Still Afloat | Gilded Delta / Delta outskirts: Still Afloat | calm, amused, has delivered half the village | open world |
| `chr_mariano` | Mariano Lagman | foreman of the shrimp-drying platforms | Gilded Delta / Delta outskirts: Still Afloat | cheerful, practical, counts shrimp by the acre | open world |
| `chr_ruby` | Miss Ruby Fontenot | schoolteacher of Still Afloat | Gilded Delta / Delta outskirts: Still Afloat | bright, firm, laughs at her own jokes first | open world |
| `chr_theophile` | Théophile Guidry | boatbuilder | Gilded Delta / Delta outskirts: Still Afloat | slow, swears gently at wood | open world |
| `chr_ulysse` | Old Ulysse Thibodeaux | fiddler at the Saturday dances | Gilded Delta / Delta outskirts: Still Afloat | plays mid-sentence, never finishes either | open world |
| `chr_crawford` | Mr. Crawford Haslam | land agent for Harrowgate Savings & Trust | Gilded Delta / Delta outskirts: Still Afloat | soft, reasonable, a Harrowgate handshake made flesh | open world |
| `chr_delphin` | Delphin Arceneaux | crawfish buyer at the Landing scale house | Mudcat Bayou / Crawdad Landing | weighs every word like a catch | ch6_crawdad_landing |
| `chr_eulalie` | Widow Eulalie Breaux | rents skiffs at the end of the crawfish dock | Mudcat Bayou / Crawdad Landing | short, unsentimental, fond of her boats | ch6_crawdad_landing |
| `chr_remy` | Father Rémy Ancelet | priest of the Landing chapel, keeper of the poor box | Mudcat Bayou / Crawdad Landing | soft, wry, notices coins by sound | ch6_crawdad_landing |
| `chr_philibert` | Philibert Doucet | keeper of Doucet's General Store | Mudcat Bayou / Crawdad Landing | tallies aloud, gives credit reluctantly and then forever | ch6_crawdad_landing |
| `chr_fifine` | Madame Fifine Robichaux | keeper of the Gator's Patience saloon | Mudcat Bayou / Crawdad Landing | low, amused, pours before she's asked | ch6_crawdad_landing |
| `chr_alcide` | Alcide Hébert | gator wrestler for the steamboat tourists | Mudcat Bayou / Crawdad Landing | showman, but the gators won't play along | open world |
| `chr_azeline` | Miss Azeline Fruge | postmistress of Crawdad Landing | Mudcat Bayou / Crawdad Landing | brisk, proud of every letter in her keeping | ch6_crawdad_landing |
| `chr_evariste` | Évariste Landry | crawfish trap maker | Mudcat Bayou / Crawdad Landing | slow, technical, joyful about willow | ch6_crawdad_landing |
| `chr_onesime` | Onésime Savoie | barber of the Landing | Mudcat Bayou / Crawdad Landing | chatty, scrapes as he talks | ch6_crawdad_landing |
| `chr_lulu` | Lulu Boudreaux | sells boiled crawfish on the dock, 9 | Mudcat Bayou / Crawdad Landing | ruthless businesswoman, tiny | ch6_crawdad_landing |
| `chr_gilford` | Gilford Bohanan | river guide, Choctaw, knows the back channels | Mudcat Bayou / Crawdad Landing | dry, exact, measures white men's maps against the water and finds them wanting | ch6_crawdad_landing |
| `chr_placide` | Placide Leblanc | agent for the river packet steamers | Mudcat Bayou / Crawdad Landing | harried, apologetic, always holding a timetable | open world |
| `chr_aglae` | Mrs. Aglaé Mouton | Mr. Wren's houseboat neighbour | Mudcat Bayou / Crawdad Landing | chatty, maternal, completely wrong about everyone | ch6_tea_with_wren |
| `chr_ovide` | Constable Ovide Comeaux | constable of Crawdad Landing | Mudcat Bayou / Crawdad Landing | drowsy, contented, deeply unambitious | ch6_crawdad_landing |
| `chr_aurele` | Doc Aurèle Melançon | the Landing's doctor | Mudcat Bayou / Crawdad Landing | tired, careful, charges in eggs | open world |
| `chr_zulma` | Tante Zulma Guilbeau | net mender, the Landing's central exchange for gossip | Mudcat Bayou / Crawdad Landing | never looks up from the net, misses nothing | ch6_crawdad_landing |
| `chr_imogene` | Imogene Spurlock | bounty hunter, working the Marshal's reward | Mudcat Bayou / Crawdad Landing | flat, contemptuous, professional | ch6_crawdad_landing |
| `chr_lafcadio` | Lafcadio Vey | ex-riverboat gambler, down on his luck | Mudcat Bayou / Crawdad Landing | elegant ruin | ch6_crawdad_landing |
| `chr_elodie` | Mrs. Élodie Arnaud | washerwoman of the Landing | Mudcat Bayou / Crawdad Landing | brisk, scornful, sleeves to the elbow | ch6_crawdad_landing |
| `chr_jules` | Jules Benoit | gator hunter | Mudcat Bayou / Crawdad Landing | low, careful, gives gators full names | open world |
| `chr_saturnine` | Mother Saturnine Pellerin | eldest of Stiltwater, rents the empty stilt houses | Mudcat Bayou / Stiltwater | ancient, steady, speaks in decisions | ch6_stiltwater |
| `chr_ovila` | Ovila Desormeaux | rope-bridge builder | Mudcat Bayou / Stiltwater | tests every bridge by jumping on it | ch6_stiltwater |
| `chr_cyprien` | Cyprien Lacombe | fisherman of Stiltwater | Mudcat Bayou / Stiltwater | gloomy, practical, generous | ch6_crawdad_landing |
| `chr_noemie` | Noémie Pellerin | Saturnine's great-granddaughter, 13 | Mudcat Bayou / Stiltwater | fierce, curious, impressed by nothing except Pip | ch6_stiltwater |
| `chr_marcel` | Old Marcel Cormier | keeper of the Stiltwater boathouse | Mudcat Bayou / Stiltwater | grumbles at boats, sings to them | ch6_stiltwater |
| `chr_apolline` | Widow Apolline Vidrine | keeps chickens on a raft | Mudcat Bayou / Stiltwater | talks to the hens, answers for them | ch6_stiltwater |
| `chr_telesphore` | Télesphore Romero | lookout drummer of Stiltwater | Mudcat Bayou / Stiltwater | speaks in rhythms | ch6_stiltwater |
| `chr_ursule` | Grand-mère Ursule Daigle | healer of Stiltwater | Mudcat Bayou / Stiltwater | brief, certain, smells of camphor | ch6_stiltwater |
| `chr_fabien` | Fabien Marcotte | smuggler, Bottomfeeder sympathiser | Mudcat Bayou / Stiltwater | easy, sly, knows every channel's price | ch6_bottomfeeders |
| `chr_aristide` | Aristide Bourque | stilt-house carpenter | Mudcat Bayou / Stiltwater | hammers between sentences | ch6_stiltwater |
| `chr_ozea` | Ozéa Trahan | young mother, fisherman's wife | Mudcat Bayou / Stiltwater | brisk, protective, funny under strain | ch6_stiltwater |
| `chr_josette` | Josette Ardoin | trader, poles a canoe of goods between Stiltwater and the Landing | Mudcat Bayou / Stiltwater | quick, bartering, everything's a deal | open world |
| `chr_hilaire` | Mayor Hilaire Gaudet | mayor of Barely Above | Mudcat Bayou / Barely Above | civic pride, measured in inches | open world |
| `chr_prosper_naquin` | Prosper Naquin | burns oyster shell for lime | Mudcat Bayou / Barely Above | dusty, cheerful, cough punctuates every sentence | open world |
| `chr_telford` | Mr. Telford Rusk | schoolmaster of a floating school (a barge) | Mudcat Bayou / Barely Above | pedantic, kind, seasick | open world |
| `chr_benoni` | Benoni Sonnier | drover of marsh cattle | Mudcat Bayou / Barely Above | shouts at cattle, whispers to people | open world |
| `chr_aimee` | Miss Aimée Dupuis | runs the Saturday dance hall on stilts | Mudcat Bayou / Barely Above | bright, quick, orders the room | open world |
| `chr_linus_pettibone` | Mr. Linus Pettibone | hermit naturalist, paints birds | Mudcat Bayou / Barely Above | whispers so as not to scare the herons | open world |
| `chr_wilmot` | Mr. Wilmot Spragg | travelling seller of Dr. Lucan Quell's tonics | Mudcat Bayou / Barely Above | patter, unshakeable, slightly yodelling | open world |
| `chr_zelie` | Captain Zélie Bourgeois | pilot of the bayou mail boat | Mudcat Bayou / Barely Above | shouts from the wheel, never stops the engine | ch6_crawdad_landing |
| `chr_dewitt` | Dewitt Snell | bayou pilot who sells to Ironside | Mudcat Bayou / Barely Above | nervous, greedy, overly friendly | ch6_stiltwater |
| `chr_hattie_vernon` | Boss Hattie Vernon | boss of the Low Expectations camp | Mudcat Bayou / Low Expectations | gravel and logic | open world |
| `chr_lafe` | Lafe Duhon | moss picker and poet | Mudcat Bayou / Low Expectations | recites as he picks | open world |
| `chr_clovis` | Clovis Theriot | cypress sawyer | Mudcat Bayou / Low Expectations | huge laugh, small words | open world |
| `chr_bernadette` | Mrs. Bernadette Lanclos | camp cook at Low Expectations | Mudcat Bayou / Low Expectations | tyrant of the pot, rival in spirit to Dee | open world |
| `chr_shadrach` | Shadrach Moody | mule skinner at the camp | Mudcat Bayou / Low Expectations | talks to mules like colleagues, to men like mules | open world |
| `chr_wiley` | Wiley Tauzin | youngest logger at the camp, 16 | Mudcat Bayou / Low Expectations | eager, foolhardy | open world |
| `chr_enoch_fusilier` | Brother Enoch Fusilier | lay preacher of the logging camp | Mudcat Bayou / Low Expectations | thunderous, preaches to the stumps | open world |
| `chr_sherwood` | Mr. Sherwood Gant | H.T. timber buyer | Mudcat Bayou / Low Expectations | oily, calculating, measures trees in dollars | open world |
| `chr_tallulah_rabalais` | Tallulah Rabalais | first mate of the Bottomfeeders | Mudcat Bayou / The Bottomfeeders' Raft | rumbling, few words, all final | ch6_bottomfeeders |
| `chr_dewey` | Dewey Lirette | apprentice card dealer on the raft | Mudcat Bayou / The Bottomfeeders' Raft | nervous, practising tells out loud | ch6_bottomfeeders |
| `chr_boom` | Gonzague "Boom" Toups | the Bottomfeeders' punt-gunner | Mudcat Bayou / The Bottomfeeders' Raft | deaf and delighted | ch6_bottomfeeders |
| `chr_celeste` | Tante Céleste Bijeaux | navigator of the Bottomfeeders | Mudcat Bayou / The Bottomfeeders' Raft | old, calm, knows the water in the dark | ch6_bottomfeeders |
| `chr_fish` | Raphaël "Fish" Faucheux | swimmer and scout of the Bottomfeeders | Mudcat Bayou / The Bottomfeeders' Raft | dripping, quick, always just surfaced | ch6_bottomfeeders |
| `chr_marceline` | Marceline Picou | cook of the raft | Mudcat Bayou / The Bottomfeeders' Raft | stirs a gumbo the size of a bathtub; considers it alive | ch6_bottomfeeders |
| `chr_fulgence` | Sexton Fulgence Bordelon | sexton of the flooded cemetery | Mudcat Bayou / The Back Channels | unbothered, buries in boats | ch6_rain_check |
| `chr_narcisse` | Old Narcisse Bergeron | ferryman at the bayou crossing | Mudcat Bayou / The Back Channels | pulls the rope, hums, says one thing per crossing | ch6_bligh |
| `chr_leontine` | Madame Léontine Rabeaux | salvage picker, lives beside the wreck of the *Bountiful* | Mudcat Bayou / The Back Channels | hoarse, mistrustful, sharp | ch6_settling_accounts |
| `chr_orrin_teal` | Orrin Teal | posse rider in Marshal Bligh's task force | Mudcat Bayou / The Back Channels | tired, decent, carries the Marshal's ledger when Gage is elsewhere | ch6_bligh |
| `chr_marieange` | Sister Marie-Ange Vautrin | hermit nun of the Sulking Cypress chapel | Mudcat Bayou / The Back Channels | serene, wry, a little deaf | open world |
| `chr_euclide` | Old Euclide Dartez | muskrat trapper | Mudcat Bayou / The Back Channels | whispery, superstitious about everything | open world |
| `chr_tobin_crake` | Tobin Crake | Ironside launch pilot | Mudcat Bayou / The Back Channels | blunt, sick of the swamp | ch6_bottomfeeders |
| `chr_percy` | Percy Lomas | card-salon steward aboard the *Prosperity* | Mudcat Bayou / The Back Channels | gliding, discreet, two decades of carrying trays past secrets | ch6_the_prosperity |
| `chr_lorelei` | Miss Lorelei Hatch | calliope player aboard the *Prosperity* | Mudcat Bayou / The Back Channels | speaks loudly from long exposure to calliopes | ch6_the_prosperity |
| `chr_zenon` | Zénon Patin | pirogue racer, undefeated on the bayou | Mudcat Bayou / The Back Channels | boastful, generous in defeat, which has never happened | open world |
| `chr_valery` | Valéry Courville | accordion player at the Gator's Patience | Mudcat Bayou / The Back Channels | squeezes a phrase between every sentence | ch6_crawdad_landing |
| `chr_thelwell` | Thelwell Gorringe | head bath attendant, Grand Thermal Spa | The Scorch / Last Resort | hushed, devoted, thrilled by a guest who complains correctly | ch5_taking_the_waters |
| `chr_undine` | Mrs. Undine Kroll | masseuse at the Grand Thermal | The Scorch / Last Resort | few words, enormous hands | ch5_taking_the_waters |
| `chr_hesketh_lyle` | Dr. Hesketh Lyle | resident physician of the Grand Thermal | The Scorch / Last Resort | prescribes waters for everything | ch5_taking_the_waters |
| `chr_oswald` | Oswald Treen | desk clerk of the Grand Thermal hotel | The Scorch / Last Resort | radiant, overeager, rings the bell for no reason | ch5_taking_the_waters |
| `chr_cyrus_ware` | Cyrus Ware | bellboy of the Grand Thermal, 15 | The Scorch / Last Resort | sprints, salutes, reports | ch5_nanny |
| `chr_dagmar` | Mrs. Dagmar Hult | head laundress of the Grand Thermal | The Scorch / Last Resort | steam, starch, no surprises left | ch5_nanny |
| `chr_jemima` | Miss Jemima Starling | teller at the Last Resort branch of the Harrowgate Savings & Trust | The Scorch / Last Resort | prim, frightened, tremendously brave once | ch5_taking_the_waters |
| `chr_linwood` | Linwood Gale | night guard at the Savings & Trust branch | The Scorch / Last Resort | shouts because he's deaf in one ear | ch5_one_last_job |
| `chr_orlando` | Orlando Vetch | telegraph operator, Last Resort | The Scorch / Last Resort | precise, dry, sends what he's paid to and remembers it | ch5_dynamite_run |
| `chr_lovisa` | Mrs. Lovisa Kidd | owner of the Last Drop saloon | The Scorch / Last Resort | deadpan, watered-down, waters nothing | ch5_mild_peril |
| `chr_quintus_fell` | Quintus Fell | undertaker of Last Resort | The Scorch / Last Resort | courteous, professional, measures everyone for a coffin "to keep his hand in" | ch5_high_noon_ish |
| `chr_rasmus` | Rasmus Thorley | bottler of Last Resort Restorative Water | The Scorch / Last Resort | salesman's optimism over a smell of eggs | ch5_mild_peril |
| `chr_fitzhugh` | Mayor Fitzhugh Oddie | mayor of Last Resort | The Scorch / Last Resort | brochure prose, spoken aloud, desperate | ch5_mild_peril |
| `chr_rowan` | Rowan Tuck | livery keeper of Last Resort | The Scorch / Last Resort | worried about heat, horses first | ch5_mild_peril |
| `chr_pius` | Pius Garrow | barber and dentist of Last Resort | The Scorch / Last Resort | chatty, two trades, both at once | ch5_mild_peril |
| `chr_whitfield` | Whitfield Dobbs | self-appointed Master of Ceremonies for duels in Last Resort | The Scorch / Last Resort | officious, thrilled, holds a rulebook | ch5_high_noon_ish |
| `chr_loretta` | Ma Loretta Parch | mother of Elroy and Delroy Parch | The Scorch / Last Resort | says even less than Delroy | ch5_high_noon_ish |
| `chr_lucasta` | Mrs. Lucasta Penrose | the spa's longest-standing guest (eleven years) | The Scorch / Last Resort | society hostess with no society | ch5_taking_the_waters |
| `chr_hester_penrose` | Miss Hester Penrose | Lucasta's niece and paid companion | The Scorch / Last Resort | crushingly bored, then not | ch5_taking_the_waters |
| `chr_ettore` | Signor Ettore Bassi | violinist, the Grand Thermal's palm-court orchestra (of one) | The Scorch / Last Resort | plays to the empty room with total commitment | ch5_taking_the_waters |
| `chr_alvah` | Alvah Hoskins | general store keeper, Last Resort | The Scorch / Last Resort | philosophical about overstock | ch5_mild_peril |
| `chr_birdie_coates` | Birdie Coates | sells "genuine spa mud" in jars, 10 | The Scorch / Last Resort | fearless salesgirl | ch5_mild_peril |
| `chr_ines` | Señora Inés Carvajal | runs the fonda across from the spa | The Scorch / Last Resort | proud, sharp, generous with the pot | ch5_mild_peril |
| `chr_gustav_oberholt` | Gustav Oberholt | boilerman of the Grand Thermal, keeper of the steam tunnels | The Scorch / Last Resort | hot, fatalistic, knows every valve by name | ch5_taking_the_waters |
| `chr_brann_kett` | Brann Kett | Ironside sergeant posted in Last Resort | The Scorch / Last Resort | patient, flat, watches the bank all day from the hotel porch | ch5_one_last_job |
| `chr_cecil` | Cecil Muncy | turnkey of Fort Contrition | The Scorch / Fort Contrition | jangles, apologises to prisoners, locks them in anyway | ch5_fort_contrition |
| `chr_mae` | Mae Dorsey | cook at Fort Contrition | The Scorch / Fort Contrition | tough, teasing, feeds prisoners better than guards | ch5_fort_contrition |
| `chr_tobit` | Tobit Vance | prisoner in cell five (horse thief) | The Scorch / Fort Contrition | conversational, ingratiating, hoping to come along | ch5_fort_contrition |
| `chr_emory` | Emory Stiles | bugler at Fort Contrition | The Scorch / Fort Contrition | tries very hard, sounds very bad | ch5_fort_contrition |
| `chr_willa` | Deputy Marshal Willa Cray | deputy marshal, Gage's rival on Bligh's task force | The Scorch / Fort Contrition | brisk, competent, contemptuous of Gage's counting | ch5_fort_contrition |
| `chr_gunnar` | Gunnar Brekke | blacksmith and farrier at Fort Contrition | The Scorch / Fort Contrition | one word at a time, hammer in between | ch5_fort_contrition |
| `chr_pilar` | Pilar Ybarra | water-wagon driver supplying the fort | The Scorch / Fort Contrition | dust-dry, every sentence a price | ch5_fort_contrition |
| `chr_burl` | Foreman Burl Tenney | quarry foreman | The Scorch / Red Shelf Quarry | bellows, counts down from ten for everything | ch5_dynamite_run |
| `chr_philo` | Philo Dunn | keeper of the quarry powder magazine | The Scorch / Red Shelf Quarry | whispers, always | ch5_dynamite_run |
| `chr_matthias` | Matthias Kemble | stonecutter at the quarry | The Scorch / Red Shelf Quarry | slow, grave, carves while talking | ch5_dynamite_run |
| `chr_dub` | Dub Holloway | mule boy at the quarry, 14 | The Scorch / Red Shelf Quarry | fast, ambitious, wants to drive a wagon | ch5_dynamite_run |
| `chr_osbert` | Mr. Osbert Aske | H.T. clerk at the quarry office | The Scorch / Red Shelf Quarry | thin, anxious, double-entry | ch5_dynamite_run |
| `chr_odessa` | Ma Odessa Greer | cook at the quarry camp | The Scorch / Red Shelf Quarry | sharp, feeds everybody, trusts nobody | ch5_dynamite_run |
| `chr_uriah` | Uriah Penny | prospector, eternal optimist | The Scorch / Slim Chance | certain of tomorrow | open world |
| `chr_ingeborg_lind` | Ingeborg Lind | assayer at Slim Chance | The Scorch / Slim Chance | precise, merciless, kind afterwards | open world |
| `chr_dolly` | Mrs. Dolly Ruark | keeps the tent saloon at Slim Chance | The Scorch / Slim Chance | loud, merry, waters nothing but the plants | open world |
| `chr_mahlon` | Mahlon Brisco | borax teamster, drives a twenty-mule team | The Scorch / Slim Chance | enormous patience, enormous vocabulary of curses, none of it strong | open world |
| `chr_philemon` | Reverend Philemon Ash | camp preacher of Slim Chance | The Scorch / Slim Chance | preaches in prospecting metaphors | open world |
| `chr_takwing` | Yuen Tak-Wing | surveyor at Slim Chance | The Scorch / Slim Chance | exact, wry, the only man who knows where the claims end | open world |
| `chr_consuelo` | Widow Consuelo Varela | owner of the richest claim in the basin | The Scorch / Slim Chance | shrewd, unbending, unimpressed by offers | open world |
| `chr_junie_pettit` | Junie Mae Pettit | pans for silver dust, 11 | The Scorch / Slim Chance | patient, small, hums | open world |
| `chr_ludlow` | Ludlow Crabbe | claim jumper | The Scorch / Slim Chance | wheedling, quick to draw, quicker to run | open world |
| `chr_cassia` | Cassia Noon | mail rider between Slim Chance and Last Resort | The Scorch / Slim Chance | breathless, always mid-ride | open world |
| `chr_ephraim_toller` | Ephraim Toller | proprietor of the Could Be Worse trading post | The Scorch / Could Be Worse | relentless, cheerful comparative | open world |
| `chr_verena` | Mrs. Verena Toller | Ephraim's wife, the post's actual brains | The Scorch / Could Be Worse | dry, efficient, rolls her eyes audibly | open world |
| `chr_cadwallader` | Professor Cadwallader Finney | travelling phrenologist | The Scorch / Could Be Worse | grand, tactile, alarmingly accurate by accident | open world |
| `chr_kee` | Kee Yazzie | Diné silversmith, trades at the post | The Scorch / Could Be Worse | quiet, exact, says the important thing last | open world |
| `chr_orpha_gleason` | Mrs. Orpha Gleason | keeper of the Could Be Worse stage station | The Scorch / Could Be Worse | brisk, matter-of-fact, times the stages | open world |
| `chr_jehu` | Jehu Platt | stagecoach driver on the Could Be Worse road | The Scorch / Could Be Worse | philosophical about being robbed | open world |
| `chr_drusilla` | Miss Drusilla Cobb | retired schoolmistress, corrects wanted posters | The Scorch / Could Be Worse | red pencil incarnate | open world |
| `chr_zebulon_marsh` | Old Zebulon Marsh | desert hermit with a burro | The Scorch / Could Be Worse | talks to the burro, the burro answers | open world |
| `chr_lorne_ebbett` | Lorne Ebbett | keeper of the Fair Warning water tank | The Scorch / Fair Warning | gloomy, accurate about danger | open world |
| `chr_theda` | Theda Brill | station agent and telegrapher at Fair Warning | The Scorch / Fair Warning | brisk, nosy, kind | open world |
| `chr_nehemiah_sykes` | Nehemiah Sykes | foreman of the Fair Warning section gang | The Scorch / Fair Warning | measured, commanding, an old track-layer's patience | open world |
| `chr_bessie` | Mrs. Bessie Coombs | runs the water-stop lunch hut | The Scorch / Fair Warning | rushed, warm, forty-five seconds per customer | open world |
| `chr_ike` | "Lazy Ike" Thurber | rides the rods, philosopher of the freight cars | The Scorch / Fair Warning | unhurried, well-travelled, lies only about distances | open world |
| `chr_bramwell` | Bramwell Tibb | sign painter to the H.T. southern line | The Scorch / Fair Warning | anxious, thorough, paints warnings for everything | open world |
| `chr_rosaura` | Rosaura Méndez | goatherd in the canyon country | The Scorch / Around Mild Peril | whistles more than she talks | ch5_mild_peril |
| `chr_thorvald` | Thorvald Eide | hermit, claims he dug the canyon | The Scorch / Around Mild Peril | dignified, outraged | ch5_mild_peril |
| `chr_zeruah` | Zeruah Kemp | water witch (dowser) | The Scorch / Around Mild Peril | hums to a forked stick | ch5_mild_peril |
| `chr_fidelia` | Mrs. Fidelia Root | keeps the only ranch near Mild Peril | The Scorch / Around Mild Peril | stoic, practical, takes no sides | ch5_mild_peril |
| `chr_erastus` | Mayor Erastus Dimmock | mayor of Second Thoughts (on reflection) | Hickory Hollows / Second Thoughts | decisive, then not | ep_second_thoughts |
| `chr_garnet` | Garnet Pruett | editor of the *Second Thoughts Gazette* | Hickory Hollows / Second Thoughts | prints, reconsiders, prints again | ep_second_thoughts |
| `chr_habakkuk` | Reverend Habakkuk Lowe | minister of the Second Thoughts church | Hickory Hollows / Second Thoughts | warm, rhetorical, preaches both sides | ep_second_thoughts |
| `chr_beatrix_moberly` | Mrs. Beatrix Moberly | keeper of Moberly's Mercantile | Hickory Hollows / Second Thoughts | brisk, accommodating, accepts all returns forever | open world |
| `chr_elkanah_rudd` | Elkanah Rudd | depot agent at the new Second Thoughts station | Hickory Hollows / Second Thoughts | proud of the depot, nervous of the timetable | ep_second_thoughts |
| `chr_bascom` | Bascom Fry | barber of Second Thoughts | Hickory Hollows / Second Thoughts | snips, stops, reconsiders | open world |
| `chr_arabella` | Mrs. Arabella Quint | keeper of the Change of Mind saloon | Hickory Hollows / Second Thoughts | wry, patient, used to refunds | open world |
| `chr_thomasina` | Miss Thomasina Fairley | schoolteacher of Second Thoughts | Hickory Hollows / Second Thoughts | chalk-dust certainty | ep_second_thoughts |
| `chr_merritt` | Dr. Merritt Collier | physician of Second Thoughts | Hickory Hollows / Second Thoughts | diagnoses, then gets a second opinion from himself | open world |
| `chr_boaz` | Sheriff Boaz Truitt | sheriff of Second Thoughts | Hickory Hollows / Second Thoughts | arrests, reconsiders, releases, re-arrests | open world |
| `chr_ormond` | Ormond Haskins | blacksmith of Second Thoughts | Hickory Hollows / Second Thoughts | slow, rhythmic, quotes the hammer | open world |
| `chr_leota` | Mrs. Leota Spence | livery keeper of Second Thoughts | Hickory Hollows / Second Thoughts | horse-first, plain-spoken | open world |
| `chr_shem` | Shem Dockery | porch sitter, the Mercantile's east bench | Hickory Hollows / Second Thoughts | slow, sure, wrong | ep_second_thoughts |
| `chr_asa` | Asa Tipton | porch sitter, the Mercantile's west bench | Hickory Hollows / Second Thoughts | contradicts Shem, always | ep_second_thoughts |
| `chr_philadelphia` | Mrs. Philadelphia Bratton | postmistress of Second Thoughts | Hickory Hollows / Second Thoughts | careful, devoted to a letter's journey | ep_second_thoughts |
| `chr_jedediah` | Jedediah Locke | undertaker and stonecarver | Hickory Hollows / Second Thoughts | grave, then revisionist | open world |
| `chr_oramae` | Ora Mae Cutshall | champion fiddler of the Hollows | Hickory Hollows / Second Thoughts | fiddle first, sentence second | open world |
| `chr_elzie` | Elzie Shope | ginseng digger | Hickory Hollows / Second Thoughts | whispers about roots like secrets | open world |
| `chr_ivalee` | Aunt Ivalee Buckner | quilt maker | Hickory Hollows / Second Thoughts | tells stories through the squares | ep_second_thoughts |
| `chr_clell` | Clell Moberly | the storekeeper's son, 9, wants to be a Plunkett agent | Hickory Hollows / Second Thoughts | whispers loudly, takes notes | ep_second_thoughts |
| `chr_peyton` | Squire Peyton Overby | justice of the peace | Hickory Hollows / Second Thoughts | pronounces, then rescinds | open world |
| `chr_ferdinand` | Bandmaster Ferdinand Klug | leader of the Second Thoughts Silver Band | Hickory Hollows / Second Thoughts | conducts conversation | ep_second_thoughts |
| `chr_electa` | Mrs. Electa Swain | keeper of the Hesitation House inn | Hickory Hollows / Second Thoughts | brisk, practical, holds two rooms for everyone | open world |
| `chr_everard_pocock` | Mr. Everard Pocock | private secretary to the Chairman (Chairman ending only) | Hickory Hollows / Second Thoughts | meticulous, weary, affectionate in spite of himself | ep_second_thoughts |
| `chr_orlena` | Orlena Hix | sells sassafras, sorghum and remedies from a wagon | Hickory Hollows / Second Thoughts | sing-song, folksy, sharp under it | open world |
| `chr_garrick_doane` | Mr. Garrick Doane | superintendent of the Half a Mind mine | Hickory Hollows / Half a Mind | smooth, regretful, quotes the Acting Chairman's memoranda | open world |
| `chr_anson` | Anson Kovach | coal miner and union organiser | Hickory Hollows / Half a Mind | quiet, iron, chooses each word like a shot | open world |
| `chr_zofia` | Zofia Kovach | runs the camp's boarding house; Anson's wife | Hickory Hollows / Half a Mind | fast, fierce, maternal | open world |
| `chr_petey` | Petey Ruszkowski | breaker boy, 11 | Hickory Hollows / Half a Mind | coughs, jokes, picks slate | open world |
| `chr_coy` | Coy Laughlin | mule driver in the mine | Hickory Hollows / Half a Mind | dark humour, talks to the mule in the dark | open world |
| `chr_waldo` | Waldo Pinch | clerk of the Half a Mind company store | Hickory Hollows / Half a Mind | miserable, honest, hates his own prices | open world |
| `chr_gwilym` | Gwilym Probert | leads the miners' choir | Hickory Hollows / Half a Mind | a tenor that fills the hollow | open world |
| `chr_elfreda` | Elfreda Toms | keeper of the mine canaries | Hickory Hollows / Half a Mind | tender, birdlike, fierce for her birds | open world |
| `chr_cicero` | Cicero Battle | coal miner, war veteran, treasurer of the union's secret fund | Hickory Hollows / Half a Mind | measured, grave, keeps sums in his head | open world |
| `chr_ugo` | Ugo Fabbri | shot-firer (powder man) at the mine | Hickory Hollows / Half a Mind | excitable, precise, gestures with lit matches | open world |
| `chr_keziah_stamper` | Elder Keziah Stamper | elder of the Change of Heart chapel | Hickory Hollows / Change of Heart | plain, slow, unbending kindness | open world |
| `chr_ozro` | Ozro Whitt | singing master, teaches shape-note singing | Hickory Hollows / Change of Heart | beats time on everything | open world |
| `chr_bethia` | Mrs. Bethia Gentry | beekeeper | Hickory Hollows / Change of Heart | calm as honey, talks the bees through the news | open world |
| `chr_altha` | Altha Ricker | weaver of the hollow | Hickory Hollows / Change of Heart | rhythmic, counts threads aloud | open world |
| `chr_whit` | Whit Mabe | old soldier, tells his war four different ways | Hickory Hollows / Change of Heart | crisp, then confused, then crisp | open world |
| `chr_lige` | Brother Lige Hensley | temperance farmer, the one sober man in the Hollows | Hickory Hollows / Change of Heart | gentle, tired, surrounded by moonshine | open world |
| `chr_tennie` | Aunt Tennie Bowles | granny-woman, healer and midwife of the hollow | Hickory Hollows / Change of Heart | blunt, certain, has seen everybody born | open world |
| `chr_jink` | Jink Ritter | carves willow whistles, 12 | Hickory Hollows / Change of Heart | whistles answers | open world |
| `chr_damaris` | Mrs. Damaris Quarrie | keeper of the Halfway Tavern | Hickory Hollows / Neither Here Nor There | weary hospitality, serves halves | open world |
| `chr_lemoine` | Lemoine Haskett | peddler working the Hollows | Hickory Hollows / Neither Here Nor There | patter, honest about being a peddler | open world |
| `chr_corbin` | Corbin Fogle | keeper of the crossroads signpost | Hickory Hollows / Neither Here Nor There | indecisive, cheerful | open world |
| `chr_arlis` | Arlis Combs | wheelwright at the crossroads | Hickory Hollows / Neither Here Nor There | hums, measures twice, speaks once | open world |
| `chr_rosina` | Madame Rosina Delacorte | retired circus equestrienne, runs a one-ring show | Hickory Hollows / Neither Here Nor There | grand, theatrical, unexpectedly tender | open world |
| `chr_ninian` | Ninian "Battling" Shaw | bare-knuckle boxer at Madame Delacorte's circus | Hickory Hollows / Neither Here Nor There | gentle, punch-drunk, poetic | open world |
| `chr_thurston` | Thurston Mays | guard on the Hollows mail coach | Hickory Hollows / Neither Here Nor There | nervous, heavily armed, deeply polite | open world |
| `chr_vestal` | Vestal Sorrow | still-master, Granny Sorrow's grandson | Hickory Hollows / The Hollow Jug Society and the Revenue Men | quiet, technical, proud of a clean run | ep_the_jug_line |
| `chr_merle` | Merle Sorrow | official taster of the Hollow Jug Society | Hickory Hollows / The Hollow Jug Society and the Revenue Men | very slow, very certain | ep_the_jug_line |
| `chr_odell` | Odell Spurlin | jug runner, drives the fastest wagon in the Hollows | Hickory Hollows / The Hollow Jug Society and the Revenue Men | drawls, then drives like a scalded cat | ep_the_jug_line |
| `chr_lonnie` | Lonnie "Jug" Ledford | plays the jug in the Society's jug band | Hickory Hollows / The Hollow Jug Society and the Revenue Men | hums into everything | ep_the_jug_line |
| `chr_pharaoh` | Pharaoh Sorrow | Granny Sorrow's elder brother, 92, guards the main still | Hickory Hollows / The Hollow Jug Society and the Revenue Men | deaf, delighted, armed with a musket older than the Territory | ep_the_jug_line |
| `chr_royal` | Revenue Inspector Royal Stimson | chief of the Territory revenue men in the Hollows | Hickory Hollows / The Hollow Jug Society and the Revenue Men | methodical, unlucky, tireless | ep_the_jug_line |
| `chr_claude` | Deputy Claude Peebles | revenue deputy, secretly fond of the product | Hickory Hollows / The Hollow Jug Society and the Revenue Men | stern, then dreamy | ep_the_jug_line |
| `chr_elam` | Elam Tackett | revenue informant | Hickory Hollows / The Hollow Jug Society and the Revenue Men | shifty, greedy, very bad at whispering | ep_the_jug_line |
| `chr_sterling` | Captain Sterling Hume | commander of the Harrowgate Railway Police (Chairman ending only; replaced Ironside) | Hickory Hollows / The Hollow Jug Society and the Revenue Men | crisp, deferential, slightly frightened of his employer | ep_the_jug_line |
| `chr_eben` | Old Eben Gaddis | keeper of the hilltop meadow above Second Thoughts | Hickory Hollows / The High Hollows | slow, sure, gives each season a name | ep_last_invitation |
| `chr_velma` | Velma Dorton | rides the mail mule over the ridges | Hickory Hollows / The High Hollows | brisk, sings to the mule on the hills | open world |
| `chr_caleb_jarrell` | Caleb Jarrell | hermit who lives in an abandoned coal drift | Hickory Hollows / The High Hollows | echoing, cheerful, a little mad | open world |
| `chr_lum` | Lum Varney | fox hunter with a pack of hounds named after virtues | Hickory Hollows / The High Hollows | hound-voice, booming, sentimental | open world |
| `chr_marit` | Miss Marit Kessel | resident engineer of the new Second Thoughts branch line | Hickory Hollows / The High Hollows | crisp, practical, delighted by gradients | ep_second_thoughts |
| `chr_burgess` | Burgess Lunsford | trapper of the ridges | Hickory Hollows / The High Hollows | low, wary, laughs at his own silence | open world |
| `chr_lydia` | Lydia Walkingstick | Cherokee basket maker on the ridges, sells at the crossroads | Hickory Hollows / The High Hollows | patient, dry, precise about cane | open world |

## Counts

| Region | Named speaking NPCs | With chapter arcs |
|---|---|---|
| Gilded Delta | 154 (Grand Terminus 140, Delta outskirts 14) | 76 |
| Mudcat Bayou | 66 | 31 |
| The Scorch | 66 | 25 |
| Hickory Hollows | 66 | 17 |
| **Total** | **352** | **149** |

Every id is `chr_<first name or nickname>`, unique in this file and absent from `characters.md`; every first
name is unique in this file and appears nowhere in `characters.md` (Cornelius and Mr. Quince's Absalom stay
the only shared first names in the game).
