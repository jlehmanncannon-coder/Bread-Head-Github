# OFF THE RAILS: Characters

Every speaking character has an id, a voice, and three sample lines. Check this file before naming
anyone new (see `bible.md` Section 9). Ages are as of 1893.

Contents: 1. Protagonist. 2. The Grim Particulars (17 incl. Cash). 3. The Plunkett Agency.
4. The Harrowgates and household. 5. The Board. 6. Antagonists. 7. Rival gangs. 8. Lawmen.
9. Recurring strangers. 10. Love interest. 11. Horses with story roles.

---

## 1. The protagonist

### "Cash" Calloway / Cornelius Phineas Harrowgate IV (`chr_cash`)
**Age 30. Enforcer of the Grim Particulars.**

**Who he is.** Raised at Harrowgate Hall by tutors, a fencing master, a nanny and a butler, with a
father who communicated by memorandum. Fluent in Latin, French, wine, dressage, whist and the seating of
bishops. Ran away at 24, the night before his first board meeting, carrying a revolver, a horse and no
money because he had never needed to carry any. Fell in with the Grim Particulars in 1888 when a coach
he was riding was robbed and he joined in out of sheer delight. Has been their enforcer for five years.

**Why "Cash".** The gang named him as a joke: he is the most broke man any of them has ever met. He has
no idea what anything costs, gives his share away, and once tried to pay for a whiskey with a
promise. "Calloway" was the name on the coach's luggage tag.

**Voice.** Low, laconic, and grave in the prestige-western way, with an educated sentence structure he
fights constantly. When stressed his grammar gets *better*. He swears in Latin under his breath. He
speaks to his horse in French when he thinks nobody's listening.

**Wants.** To keep having fun: the robbing, the riding, the campfire, the feeling of being needed for
something other than his signature. Underneath: to be loved by people who don't know what he's worth.

**Needs.** To find out that they might love him anyway, and that running from the power to help them
isn't the same as being free.

**Lies he tells.** He grew up "around horses" (true: 140 of them). His father was "in transport" (true).
He's from "back east, a small place" (Harrowgate Hall has 96 rooms). He's never been to Grand Terminus
(he was christened in its cathedral). He can't read Latin (he can read Latin).

**Tells (the Cover slips writers can use).**
- Stands when a woman enters. Every time. Often mid-gunfight.
- Holds a tin cup like porcelain, little finger out, and catches himself.
- Corrects grammar and Latin reflexively, then pretends he was clearing his throat.
- Has never washed his own clothes. Thinks laundry is something that happens overnight.
- Knows the vintage of anything, including moonshine ("Tuesday?").
- Cannot count coins. Knows the bond yield of the H.T. to two decimal places.
- Turns his head when anyone says "Cornelius" (see Corny Webb).
- Hums a waltz when he's nervous. The same waltz (*The Harrowgate Quadrille*, written for his christening).
- Sleeps on his back with his hands folded, "like a man laid out for a viewing", per Dee.

**Sample lines.**
1. "I don't want the money. I want the money to stop wanting me."
2. "Out here a man's only as good as his word. Mine's 'no'."
3. *(to Biscuit, quietly)* "Ma chère. Tais-toi. They'll hear you being beautiful."

---

## 2. The Grim Particulars

A gang of fifteen to twenty depending on the season, of whom sixteen (plus Cash) are core. They rob the
H.T. and anyone who looks like the H.T. They have a constitution (unratified), minutes (kept by Virgil),
and a Plan (kept by the Captain). Their name comes from the Captain's first speech: "We are not a gang.
We are a list of grim particulars that the railroad will one day have to answer for." Somebody wrote it
on a flag. It stuck.

Camp roles determine who runs which camp station (see systems for camp).

| id | Name | Role | Age |
|---|---|---|---|
| `chr_captain` | Augusta "the Captain" Thorne | leader | 47 |
| `chr_lettie` | Lettie Crane | sharpshooter, Cash's best friend | 29 |
| `chr_deacon` | Ezekiel "Deacon" Moss | elder, conscience, ex-track-layer | 63 |
| `chr_pratt` | Ignatius "Scholar" Pratt | con man, self-educated | 41 |
| `chr_hob` | Hob Gallagher | horse wrangler, muscle | 35 |
| `chr_dee` | Dolores "Dee" Ruiz | camp cook, quartermaster | 52 |
| `chr_pip` | Pip Lockwood | the kid, errand runner | 14 |
| `chr_virgil` | Virgil Stokes | treasurer, keeper of the ledger | 38 |
| `chr_goldie` | Marigold "Goldie" Pike | dynamite | 33 |
| `chr_rufus` | "Lucky" Rufus Bell | general hand, cursed | 27 |
| `chr_amos` | Amos Hart | fiddle, lookout | 24 |
| `chr_absalom` | Absalom Hart | harmonica, lookout | 24 |
| `chr_nell` | Nell Barlow | driver, getaway | 26 |
| `chr_corny` | Cornelius "Corny" Webb | lookout (and secret Plunkett agent) | 36 |
| `chr_wick` | Old Wick | living legend, allegedly | 79 |
| `chr_hen` | Henrietta "Hen" Okafor | scout, tracker | 40 |

Plus the camp dog, **Sergeant** (a terrier mix who barks at agents but never at Cash, and who will
fetch Cash's slippers from nowhere, a recurring Cover hazard).

---

### Augusta "the Captain" Thorne (`chr_captain`)
**Role:** leader. Was never a captain of anything; claims a different war each time she's asked.
**Look:** long duster, officer's hat from no army, a spyglass she uses for dramatic effect.
**The Plan:** the **People's Line**, a railroad owned by the people who ride it, running "everywhere
nobody's ever wanted to go". The Plan has numbered Steps. She adds Steps when Steps fail. By Chapter 5
she's on Step Eleven, which is the same as Step Four.
**Wound:** five years ago the H.T. called in the mortgage on her family's farm at Thorne's Crossing in
Big Lonesome and laid track through her husband's grave. She doesn't tell this story. Deacon does.
**Voice:** a preacher's cadence with an accountant's precision. Speaks to the gang as "children" even
though half are older than her.
**Secret:** the Plan was never about money. She's been saving every share she doesn't need in a coffee
can to buy back Thorne's Crossing. It holds $412.
**Arc:** from righteous rage against "the Harrowgates" as an idea, to discovering one of them is the
person she trusts most; from exile of Cash (Ch5) to accepting his help (Ch6) to the possibility of
actually getting her railroad (ending).
**Running gag:** every speech ends with "Step [N]." which the gang chants back without enthusiasm.
**If she learned the truth:** (only at the scripted reveal) She doesn't shout. She goes very quiet, takes
off her hat, and asks him how much her farm cost his family. He knows the number. That's worse.
**Sample lines.**
1. "They built a railroad on our backs, children. Least we can do is stand up."
2. "Step Four. We go where the money is, we take what's ours, we leave a receipt."
3. "I don't need you to be good, Cash. I need you to be here."

### Lettie Crane (`chr_lettie`)
**Role:** sharpshooter. Best shot in the gang until Cash showed up; competitive about it ever since.
Cash's best friend.
**Voice:** dry, economical, curious. Asks the questions nobody else does, then answers them herself.
**Secret:** she can read and write beautifully and hides it, because her father beat her for "putting
on airs". She and Cash are hiding the same thing from opposite ends.
**Arc:** the reveal hurts her most, because she told him everything. In Chapter 6 she comes to find him
alone; their reconciliation is the emotional climax of the game (`ch6_rain_check`).
**Running gag:** she keeps a running score of their shooting contests on her hat band. It is always
contested.
**If she learned the truth:** never eligible for Hard Questions (see bible 6.1). At the reveal she
laughs, once, at the sheer size of it, then leaves camp for two days.
**Sample lines.**
1. "That's forty-one to forty. Don't say it was a cross wind. There's no wind."
2. "You ever notice you hold a tin cup like it owes you an apology?"
3. "I told you about my pa. I told you about the river. What did you tell me? Your name was a luggage tag."

### Ezekiel "Deacon" Moss (`chr_deacon`)
**Role:** the elder. Laid H.T. track for twenty years until a rail fell on his back. Was never a
deacon; got the name for sitting at the back of every room. The gang's conscience and storyteller.
**Voice:** slow, warm, biblical in rhythm without quoting scripture. Ends stories before the end.
**Secret:** he met Cornelius Harrowgate III once, at a line-opening, and the man shook his hand and
thanked him by name. He has never told anyone because it complicates his hate.
**Arc:** the first to understand Cash at the reveal, and the one who argues for him at the vote.
Wounded in Chapter 2 (`ch2_orchard_fire`), which slows him for the rest of the story.
**Running gag:** "That reminds me of a man I knew..." and the man is always, eventually, himself.
**If he learned the truth (Hard Questions):** "I know whose hands those are, son. Held a spike maul
twenty years for 'em." Becomes protective; starts covering for slips with stories that run long on
purpose.
**Sample lines.**
1. "A railroad's just a long line of men's backs, with a fancy car at one end."
2. "I won't tell you how that story ends. You'll find out. Everybody does."
3. "You can carry a secret a long way, son. Can't carry it and a person both."

### Ignatius "Scholar" Pratt (`chr_pratt`)
**Role:** con man, forger, the gang's "educated man". Self-taught from a crate of encyclopaedias
(volumes A to M; he is weak on everything after M).
**Voice:** florid, confident, wrong. Uses Latin he has learned phonetically.
**Secret:** he has a real affection for learning and is ashamed he never had schooling. Cash's
corrections wound him more than either admits.
**Arc:** Pratt is Cash's chief Cover hazard and comic partner. He suspects early (he notices the
correct Latin) but misreads it: until Chapter 4 he believes Cash is a *defrocked professor*. At the
reveal he's oddly relieved ("A professor I could not have forgiven.").
**Running gag:** misused Latin. "Carpe per diem." "Et tu, brucellosis." Cash's urge to correct him is a
recurring Habit Check.
**If he learned the truth (Hard Questions):** asks for lessons. Cash tutors him in secret at night;
Pratt's Latin gets *worse* in public so nobody notices.
**Sample lines.**
1. "As the Romans said: veni, vidi, vamoose."
2. "I have read the encyclopaedia, Cash. Most of it. All the important letters."
3. "You knew that was the ablative. You *knew* it. Who taught you the ablative, Cash?"

### Hob Gallagher (`chr_hob`)
**Role:** horse wrangler and muscle. Two metres of gentle. Talks to horses more than people.
**Voice:** soft, slow, few words, all of them kind. Calls everyone "friend", including horses.
**Secret:** dreams of running a stud farm and has a notebook of imaginary breeding pairs going back
twenty years.
**Arc:** horse-system mentor. Introduces horse care (Ch1) and breeding (Ch2). Suspects nothing about Cash
but everything about Biscuit ("This horse has been to a dentist. A *good* one.").
**Running gag:** gives every horse a full name with a middle name. "Turnip Augustine. Mrs. Doyle
Catherine."
**If he learned the truth (Hard Questions):** asks, only, if he could visit the Harrowgate stables one
day. Then keeps the secret better than anyone, because he has no interest in it.
**Sample lines.**
1. "Easy, friend. He's not mad at you. He's mad at the world. You're just in it."
2. "Your mare's got legs like a church. Where'd you say she came from?"
3. "Brush with the grain, Cash. She'll tell you when you're wrong. She'll tell you loud."

### Dolores "Dee" Ruiz (`chr_dee`)
**Role:** cook and quartermaster. Tyrant of the stew pot. Runs camp supplies (systems: camp provisions).
**Voice:** clipped, motherly, threatening. Feeds you while insulting you.
**Secret:** cooked for twelve years in the kitchens of a Grand Terminus hotel owned by the H.T. She was
fired for serving the board soup they "didn't order". She knows what rich men eat and how. She is the
first to notice Cash's table manners and decides, privately, not to say.
**Arc:** quietly In the Know from Chapter 2 regardless of Cover (she figured it out from the way he holds
a soup spoon), revealed when she covers for him at the reveal: "I've known since the orchard. Sit down.
Eat."
**Running gag:** the stew. It's always the stew. "It's a different stew." It is not.
**If she learned the truth (Hard Questions):** see above; she already knows. Her Hard Questions scene
is her telling him he can stop pretending to like the stew.
**Sample lines.**
1. "Eat. You're thin as a rich man's promise."
2. "It's a different stew. I put a different thing in it."
3. "You hold that spoon like you're scared it'll report you."

### Pip Lockwood (`chr_pip`)
**Role:** the gang's kid. Runs errands, holds horses, wants to be Cash.
**Voice:** fast, eager, all questions, imitates Cash's gravel voice badly.
**Secret:** he's been copying Cash's manners on purpose because he thinks they're how outlaws act.
Pip is a walking Cover hazard: he bows to ladies, says "pardon", and once asked Dee for a finger bowl.
**Arc:** learns from Cash, gets hurt by the lie, and in Chapter 6 decides "manners are fine, actually,
you just have to use them on the right people." In the Chapter 4 cave choice, Pip is in one of the two
groups.
**Running gag:** whatever Cash just did, Pip does five minutes later in front of the whole gang.
**If he learned the truth (Hard Questions):** asks if he can have a castle. Then takes the secret so
seriously he becomes unbearable ("I can't tell you. I'm sworn. I'm SWORN, Hob.").
**Sample lines.**
1. "Cash says you always stand up when a lady comes in. Even in a fight. Even if she's shooting at you."
2. "Is it true you once robbed a train with just a spoon? Which spoon? Cash has a lot of opinions about spoons."
3. "I'm gonna be an enforcer. Or a duke. Whichever has better hats."

### Virgil Stokes (`chr_virgil`)
**Role:** treasurer. Keeps the ledger, splits the take, deducts for everything.
**Voice:** nasal, exact, aggrieved. Talks in sums.
**Secret:** a clerk for nine years at the Harrowgate Savings & Trust, fired in the first Consolidation
cuts. He hates the H.T. personally and envies everyone. He has been skimming 4% for six years "for a
rainy day".
**Arc:** **the betrayer.** Suspects Cash from Chapter 3 (Cash signs a loot receipt "C.P.H." by reflex).
In Chapter 5 he sells the gang's bank plan to Thaddeus for a clerk's dream: a vice-presidency. In
Chapter 6 he leads Ironside to the bayou hideout. Fate decided by the player in `ch6_settling_accounts`.
**Running gag:** "We're four dollars short." Always four. (It's his skim, rounded.)
**If he learned the truth:** never eligible for Hard Questions. He learns by deduction in Chapter 5
and does exactly what he'd do: he sells it.
**Sample lines.**
1. "Your share is eleven dollars, less camp, less ammunition, less that hat. Six dollars."
2. "We're four dollars short. I don't know how. I never know how."
3. "Everybody here loves you, Cash. That's not an asset. That's a liability you haven't called in yet."

### Marigold "Goldie" Pike (`chr_goldie`)
**Role:** dynamite and demolitions. Missing two fingers; counts to eight on her hands and finds this
very funny.
**Voice:** cheerful, technical, loud (slightly deaf). Narrates explosions like a cooking recipe.
**Secret:** trained as a chemist's assistant; she knows real chemistry and is delighted when Cash does
too. She is the only one who'd be *thrilled* to learn he had tutors.
**Arc:** her dynamite opens the Ch1 express safe, the Ch3 trestle, the Ch4 mine and the Ch7 Exposition
wall. In the Ch4 cave choice she's in Virgil's group.
**Running gag:** "That's not a big bang. You'll know a big bang." Then a big bang.
**If she learned the truth (Hard Questions):** "Do you know what you could BUY? Do you know how much
NITROGLYCERIN—" Keeps the secret in exchange for a list.
**Sample lines.**
1. "Little stick for the lock, big stick for the feelings."
2. "Stand back. No. Further. No, further than that. Further than you think. There."
3. "You said 'exothermic'. Nobody says exothermic. Cash. Where'd you learn exothermic?"

### "Lucky" Rufus Bell (`chr_rufus`)
**Role:** general hand. Struck by lightning twice, bitten by a horse, a snake, and a different horse.
**Voice:** sunny, philosophical, unshakeably optimistic.
**Secret:** none. He is the one person in the Territory with no secret, and the gang finds this
suspicious.
**Arc:** comic relief that turns: in Chapter 4 he's buried in an avalanche (`ch4_avalanche_season`) and
survives, of course, and says the most sincere thing in the chapter.
**Running gag:** each chapter something new and terrible happens to him off-screen and he reports it
cheerfully at camp.
**If he learned the truth (Hard Questions):** "Huh! Well. That's lucky." Forgets about it within the
hour. Actually forgets. Cover returns to 50 but he's not In the Know any more by next chapter.
**Sample lines.**
1. "Got bit by a goose today. Not a mean goose. Just a goose doing its job."
2. "Lightning never strikes twice, they say. They're wrong, but it's nice that they say it."
3. "If you think about it, every day you don't fall down a well is a good day."

### Amos Hart and Absalom Hart (`chr_amos`, `chr_absalom`)
**Role:** twin lookouts and camp musicians (Amos: fiddle; Absalom: harmonica). They hate each other's
instruments and are never apart.
**Voice:** they finish each other's sentences wrongly, on purpose.
**Secret:** they've been writing a song about Cash for two years, "The Ballad of Cash Calloway", which
is wildly inaccurate and gets a new verse each chapter. The final verse, in the ending, is accurate.
**Arc:** comic chorus. At the reveal, they have to rewrite the whole song, and are furious about the
rhyme scheme.
**Running gag:** the Ballad. Each chapter's campfire adds a verse (lyrics in `jokes.md`).
**If they learned the truth (Hard Questions, as a pair):** immediately write a verse about it, then
realise they can't sing it, then sing it very quietly at every campfire as "an instrumental".
**Sample lines.**
1. **AMOS:** "He rode in from the east—" **ABSALOM:** "—on a horse made of gold—" **AMOS:** "That's not true." **ABSALOM:** "It rhymes with nothing, but it's true."
2. **ABSALOM:** "Amos tunes his fiddle like he's mad at it." **AMOS:** "I am mad at it."
3. **AMOS:** "Verse nine." **ABSALOM:** "Verse ten. He skipped verse nine."

### Nell Barlow (`chr_nell`)
**Role:** driver. Stagecoaches, wagons, getaway buckboards. Speed-obsessed. Wants, more than anything,
to drive a locomotive.
**Voice:** breathless, mechanical, talks about vehicles like horses and horses like vehicles.
**Secret:** she's applied to be an H.T. engine driver four times under four names and been refused
four times ("no women on the footplate").
**Arc:** learns to drive a logging locomotive in Chapter 3 (`ch3_footplate`), drives the getaway
locomotive in the Chapter 7 finale through the Exposition wall.
**Running gag:** times everything. "Four minutes eleven from the bank to the creek. We can do three
fifty."
**If she learned the truth (Hard Questions):** "So you could just. Give me a train." "I could." "Don't.
I want to steal one."
**Sample lines.**
1. "That coach has a bad left rear wheel. I could hear it from the ridge. I'm in love with it."
2. "Three minutes fifty. We lost nine seconds when Rufus fell off."
3. "Someday I'm gonna drive the biggest engine in the Territory straight through a wall."

### Cornelius "Corny" Webb (`chr_corny`)
**Role:** lookout. Dull, punctual, forgettable. Falls asleep on watch constantly.
**Voice:** flat, polite, mild. Uses complete sentences. Says "certainly" a lot.
**Secret:** **Corny is a Plunkett agent**, placed in the gang two years ago to confirm the heir's
identity. He sent one telegram ("CONFIRMED STOP ADVISE PATIENCE STOP") and then went quiet, because he
liked it here. His napping is cover: Plunkett agents never nap, so nobody would suspect a man who
naps. He has been quietly smoothing Cash's slips for two years (his "decoy" moments are some of the +10
Cover events).
**Arc:** Cash discovers him in Chapter 3 (`ch3_corny_on_watch`). They become co-conspirators. At the
reveal Corny outs himself in solidarity and is exiled too. He and Cash are the two exiles in Chapter 6.
In the epilogue he either returns to the agency or resigns to stay with the gang.
**Running gag:** whenever someone says "Cornelius", both men turn their heads. The gang thinks Cash is
being polite.
**If he learned the truth:** he already knows. That's the gag.
**Sample lines.**
1. "I'm awake. I'm resting my eyes in a vigilant manner."
2. "Certainly, Captain. Nothing to report. Some birds."
3. *(to Cash, in private, Ch3)* "I'm sorry, sir. Mr. Calloway. Cash. I'm so sorry. I love it here."

### Old Wick (`chr_wick`)
**Role:** living legend. Claims to have ridden with every famous outlaw, at every famous event, including
several on the same day in different places. Nobody knows his first name, including him.
**Voice:** creaky, mostly deaf, entirely confident. Every sentence starts mid-story.
**Secret:** he actually did all of it. Every story is true. This is never confirmed in dialogue; it is
confirmed in collectibles (newspaper clippings, photographs; see `jokes.md`).
**Arc:** comic chorus; gives the duel lesson in Chapter 5 (`ch5_high_noon_ish`).
**Running gag:** "I knew your father." He says this to everyone. In Chapter 7, he says it to Cash in
front of a portrait of Cornelius III, and it's true.
**If he learned the truth (Hard Questions):** "Harrowgate? I knew your father." Tells nobody because he
forgets who he's talking to.
**Sample lines.**
1. "—and that's how I lost the ear. The other ear I lost honest."
2. "I knew your father. Bad hat. Good teeth."
3. "When I was your age we didn't have railroads. We had horses and grudges."

### Henrietta "Hen" Okafor (`chr_hen`)
**Role:** scout and tracker. Ex-cavalry (as a laundress, then as a scout, after she out-tracked the
scouts). Notices everything.
**Voice:** minimal, observational, devastating. States facts and lets them sit.
**Secret:** she knew from his boots, the first week. She's been waiting five years for him to tell her.
She would never say this.
**Arc:** the most dangerous Cover threat by design: her per-member suspicion rises fastest. If Cover
stays high she confronts him anyway in Chapter 4 (`ch4_snow_tracks`), scripted, with an option to
confess (she becomes In the Know).
**Running gag:** "Rider. Two miles. Tired horse. Owes money." She reads people like tracks.
**If she learned the truth (Hard Questions):** "Took you long enough." Becomes his advance warning
system for agents ("Two Plunketts, east ridge, one has a cello.").
**Sample lines.**
1. "Your boots were handmade. Five years ago. Resoled since, badly. By you."
2. "Rider. East. Bowler hat. Polite."
3. "I don't need to know where you're from. I know where you're going. Toward trouble, mostly."

---

## 3. The Plunkett National Detective Agency

Plunkett agents dress in dove grey with a small silver lapel pin (an open eye). They are always
punctual, never armed with anything lethal, and always carry a spare cravat in the client's size.

### Mrs. Constance Plunkett (`chr_mrs_plunkett`)
**Founder.** Seventy, small, upright. Has not been observed asleep since 1861. Appears in person only in
Chapter 7. Speaks to Cash once, at the Convention, as a professional to a worthy opponent.
**Voice:** a headmistress who has already read your file.
**Sample lines.**
1. "Thirty-two years, Mr. Harrowgate. Nobody has ever been late. Do not make me break my record for you."
2. "Napping is merely surrender with a pillow."
3. "You have been a pleasure to pursue. That is not a compliment. It is an invoice."

### Senior Agent Horace Wren (`chr_wren`)
**Persona:** the Butler-Bloodhound. Lead agent on the Harrowgate recovery. Tall, thin, melancholy, a
fountain pen behind the ear. Delivers every engraved invitation by hand on a silver tray.
**Method:** patience and paperwork. Knows Cash's schedule better than Cash. Never chases. Is simply
*there*, at the bar, at the next table, on the train.
**Escalating schemes (across the game):** the engraved invitation (Ch1), the invitation delivered
by pie (Ch2), the invitation at the bottom of a safe Cash is robbing (Ch3), the invitation carved into
a mine wall (Ch4), the invitation in the bank vault (Ch5), tea on the bayou with no invitation at all
(Ch6), and finally the Convention itself brought to Cash (Ch7).
**Arc:** antagonist, then ally. In Chapter 6 he finds Cash at his lowest and, rather than capture him,
pours tea, explains the Consolidation and Article XII, and says the most serious thing in the game:
"You do not have to want it. But someone will have it."
**Running gag:** "Do give my regards to [lie Cash just told]." He plays along with every cover story,
gravely.
**Sample lines.**
1. "Good evening, Mr. Harrowgate. You are cordially invited. You are, in fact, surrounded."
2. "Do give my regards to your dentist."
3. "I have pursued forty-one heirs, sir. Forty enjoyed their inheritance. I suspect you might be the one who deserves it."

### Agent Mabel Tuttle (`chr_mabel`)
**Persona:** the Wedding Planner. Large, delighted, a lasso champion of three state fairs. Treats every
capture like an event: seating charts, timing, music, a buffet for the agents.
**Method:** the **Lasso Brigade** (six agents with ropes). Systemic capture squads are "Tuttle teams".
Mabel's set pieces include the Ch4 fake wedding.
**Running gag:** every capture plan has a theme. "Tonight's theme is Autumn Harvest."
**Sample lines.**
1. "Positions, everyone! Remember: we are lassoing the *gentleman*, not the horse. We are not doing the horse again."
2. "Oh, he's running! Lovely! Running is so good for the complexion before a fitting."
3. "I've got a quartet in the alley and a cake in the wagon, Mr. Harrowgate. One way or another you're coming to a party."

### Agent Bartholomew "Barty" Finch (`chr_barty`)
**Persona:** the Master of Disguise, who is terrible at disguise. Young, earnest, enormously proud.
Appears in every chapter in a costume (a washerwoman, a cactus, a pie, a bear, a nun, a second Cash).
**Method:** infiltration. Is always recognised, always insists he is not himself.
**Arc:** in Chapter 7 he finally pulls off a perfect disguise (as Cash himself, a decoy that saves
Cash's life). Nobody notices because nobody ever looks at Barty.
**Running gag:** "I am not Agent Finch. I am a local [noun]."
**Sample lines.**
1. "I am not Agent Finch. I am an ordinary cactus, going about my business."
2. "Sir, please don't look at me directly; it breaks the disguise."
3. "I've been undercover as a washerwoman for six weeks, sir. I have learned so much about starch."

### Agent Lazarus Quiet (`chr_quiet`)
**Persona:** the Silent One. Has taken a vow of discretion and communicates only in engraved cards he
hands over with a small bow. Huge. Never runs. Always arrives anyway.
**Method:** the **net cannon** and appearing at exits.
**Sample lines (cards).**
1. *(card)* "MR. QUIET REGRETS THE INCONVENIENCE."
2. *(card)* "THIS EXIT IS ALSO MR. QUIET."
3. *(card)* "MR. QUIET HAS A CARD FOR THIS TOO."

### Mr. Pomfrey (`chr_pomfrey`)
**Persona:** the Valet. Steward of **the Courtesy**, the agency's private car. Shaves, scrubs and
dresses Cash every time he is Plunketted. Unflappable. Has a dozen variant lines per capture (see
`barks.json` `courtesy_wake`). Formerly a Harrowgate Hall footman; was Cash's valet when Cash was
twelve.
**In the Gilded Hour:** at tier 3 ("The Valet", gunplay.md F.3) Cash remembers him: a translucent white
glove, the young Pomfrey's, reloads the revolver once and fades. Cash has never mentioned this to him.
**Running gag:** he always has one last item for Cash as Cash escapes (a hat, an umbrella, a sandwich,
a letter from his mother). He throws it after him.
**Sample lines.**
1. "Good morning, Mr. Harrowgate. Please don't move. I'm nearly finished with the difficult part."
2. "Your effects have been laundered, sir. The revolver was in a shocking state. I've oiled it. I've also oiled the bullets. I'm told that was a mistake."
3. "Sir. Your hat." *(throws hat)* "Mind the river."

### Corny Webb
See Grim Particulars. On the agency's books as **Agent C. Webb, Deep Placement, status: Unresponsive.**

---

## 4. The Harrowgates and household

### Mrs. Honoria Harrowgate (`chr_honoria`)
**Cash's mother.** Sixty. Steel and lace. Writes him a letter every week, addressed to "Master
Cornelius, c/o Any Post Office, The Territory". The Territory's post offices hold several hundred.
**Secret:** she was a circus equestrienne before she married. She knows exactly why he ran, and envies
him. She hired Plunkett not to drag him home, but because she knew Thaddeus would come for him and
Plunkett was the only way to make sure he arrived alive.
**Arc:** at the Ch2 Harvest Ball she sees him mid-heist and covers for him ("Have we met?"). In Ch7
(`ch7_mother`) she tells him the truth and gives him the choice, not an order.
**Sample lines.**
1. "Cornelius, you are robbing my house. Stand up straight while you do it."
2. "I don't want you home, darling. I want you alive. Those are different invitations."
3. "Your father wrote me memoranda. You write me nothing. I'm not sure which is worse; at least yours are short."

### Thaddeus Harrowgate (`chr_thaddeus`)
See Antagonists.

### Winifred "Winnie" Harrowgate (`chr_winnie`)
**Cousin, 26, Thaddeus's daughter.** Brilliant engineer, actually reads the H.T. accounts, cannot get
anyone on the Board to listen because she is a woman and young. Not her father's ally.
**Arc:** introduced at the Harvest Ball (Ch2) where she catches Cash and, instead of raising the alarm,
asks him to steal her father's correspondence too. Helps him get the Ledger (Ch6). Potential successor
in The Cousin / People's Line endings.
**Sample lines.**
1. "You're stealing the silver. That's adorable. The silver's worth nothing. Steal the filing cabinet."
2. "I've read every page of the H.T. ledgers since I was twelve, Cornelius. I'd be a terrible chairman. That's why I'd be good."
3. "Father thinks the railroad is a kingdom. It's a timetable. Someone just has to keep it."

### Grisewood (`chr_grisewood`)
**The Harrowgate butler.** Seventy-four. Recognises Cash instantly in any disguise, at any distance, at
any time. He is the single most dangerous Cover hazard in the game because he cannot stop himself
saying "Master Cornelius." Appears in Ch2 and, alarmingly, in random encounters thereafter (he takes
annual leave and travels the Territory).
**Sample lines.**
1. "Master Corn— Mister. Mister... Person. Good evening, unknown gentleman."
2. "I have laid out your riding things, sir. I didn't know where you'd be. I laid them out in several places."
3. "The household has been very quiet since you left, sir. I have enjoyed it immensely. I wish you'd come back."

### Nanny Prudence Oakes (`chr_nanny`)
**Cash's nanny, now 80.** Recruited by Plunkett in Ch5 to "talk sense into him". Turns out to be the
toughest person in the game.
**Sample lines.**
1. "Cornelius. Elbows."
2. "I have outlived four husbands and a war, young man. I can outlast you on a staircase."
3. "Don't tell me you're happy. Show me your teeth. Ah. You *are* happy. Well. Drat."

### Dr. Aldous Penhallow (`chr_penhallow`)
**Cash's old Latin tutor, now a mine engineer in Pickaxe (Ch4).** Greets Cash in Latin across a crowded
mine office. Attempts mild blackmail, is terrible at it.
**Sample lines.**
1. "Salve, Corneli! Quid agis? *(beat)* That's 'how are you'. You know that. You conjugated it at six."
2. "I'm not blackmailing you. I'm merely observing that I'm owed eleven years of back pay and you're standing right there."
3. "The vocative, Cornelius! Even in danger! *Especially* in danger!"

### Maître Auguste Fontcourt (voice only) (`chr_fontcourt`)
**The fencing master.** Long dead. Heard only in the Gilded Hour (the slow-time ability, gunplay.md F).
**Sample lines.**
1. "Posture, young master. The elbow is a gentleman."
2. "Breathe out. A gentleman fires on the exhale."
3. "Again. Slower. Speed is merely patience in a hurry."

---

## 5. The Board of Harrowgate Transcontinental

Seven directors plus the Acting Chairman. Each has one obsession. They are sycophantic, sleepy, and
vote unanimously for whoever spoke last. In Chapter 7 the whole board is on the Convention floor.

| id | Name | Obsession | Sample lines |
|---|---|---|---|
| `chr_ogilvy` | Mr. Lionel Ogilvy | sleep (the only person Plunkett has failed to keep awake) | "Mm? Aye. Aye. Whatever he said." / "Wake me for the vote. Or for lunch. Whichever comes first." / "I've been on this board thirty years and I've enjoyed every minute I was awake for." |
| `chr_fitzwalter_vane` | Colonel Ambrose Fitzwalter-Vane | his moustache, his war record (both disputed) | "In my day an heir was delivered by stork, sir, and the stork was *punctual*." / "I have commanded men." / "Hm? Yes. Fire whoever it is." |
| `chr_dowager_pennywhistle` | Lady Euphemia Pennywhistle | her eleven pugs | "Mr. Harrowgate, would you hold Lancelot? Gawain's been sick in the Chairman's hat." / "I'll vote however Galahad votes." / "Railroads are just very long dogs, if you think about it." |
| `chr_brassington` | Mr. Hollis Brassington | money, specifically his | "Moving on to item one: me." / "I abstain. On principle. The principle is that I haven't been paid." / "A dividend is a love letter, gentlemen." |
| `chr_stroud` | Judge Ellery Stroud | rules (he wrote Article XII) | "The charter is perfectly clear and nobody has read it." / "Article Twelve. A felon may not sit. I wrote it. I'm very proud of it." / "Order. Order. I'll have order or I'll have lunch." |
| `chr_marchbanks` | Mrs. Delia Marchbanks | the seating chart | "If the heir sits *there*, the bishop sits *where*?" / "I spent four months on this chart. He'll sit in it or he'll sit in jail." / "No one is to be seated next to the Colonel. That is a mercy." |
| `chr_quince` | Mr. Absalom Quince | timetables (an ally in disguise; votes with Winnie) | "The 9:40 is late. The 9:40 is never late. Something's wrong." / "I don't care who sits in the chair as long as the trains run." / "Miss Harrowgate is right. She's always right. It's very inconvenient." |

(Note: Mr. Quince's first name duplicates Absalom Hart. Writers: refer to him only as "Mr. Quince".
This is the single permitted exception besides Cornelius; do not add more.)

---

## 6. Antagonists

### Thaddeus Harrowgate (`chr_thaddeus`)
**Acting Chairman. Cash's uncle. 58.** Charming, reasonable, beautifully dressed, and a monster with a
ledger. Speaks in the language of efficiency: "rationalise", "consolidate", "regrettable but necessary".
**Want:** the Chair in perpetuity and the Plan of Consolidation.
**Method:** he cannot harm the heir publicly. So: fund Marshal Bligh to get Cash convicted (Article
XII), hire Ironside for "property protection", and, once the gang learns the truth, buy Virgil.
**Fate:** decided at the finale. If `ledger_delivered`, he's arrested on the Convention floor by Marshal
Bligh. If not, he survives to the epilogue.
**Sample lines.**
1. "I'm not a villain, Cornelius. I'm a *spreadsheet*. Villains have feelings."
2. "Nobody is being evicted. Some people are being *relocated* to *elsewhere*, which is a lovely place."
3. "Your father kept forty branch lines open out of sentiment. I'm keeping four out of arithmetic."

### Ezra Coldwell (`chr_coldwell`)
**Superintendent of Ironside Protective Services.** Railroad police turned private army. Grey coat,
iron badge, voice like a shovel in gravel. The impolite mirror of the agency: he despises Plunkett.
**Arc:** Ch2 burns the camp; Ch4 leads the cave assault; Ch5 waits in the bank; Ch7 the final duel on
the Convention floor among the display engines.
**Sample lines.**
1. "Plunkett sends invitations. I send men."
2. "The heir's a property matter. Properties get *cleared*."
3. "You and me both know how this ends, rich boy. One of us stops being a problem."

### Virgil Stokes
See Grim Particulars. Becomes an antagonist in Chapters 5 and 6.

---

## 7. Rival gangs

### The Tallgrass Boys (Big Lonesome) (`chr_orville` + generic)
Cattle and horse rustlers. Six brothers and cousins led by **Orville Puckett**, 22, who idolises
Cash and steals from the Grim Particulars mainly to be noticed.
**Orville's lines.**
1. "You're Cash Calloway! Shoot, I'm getting robbed by Cash Calloway! Can you sign my hat? Sign it with a bullet hole!"
2. "We ain't rustlers. We're horse *relocators*."
3. "Someday folks'll say 'there goes Orville Puckett' and they won't mean 'run'."

### The Velvet Hand (Grand Terminus) (`chr_severine`)
Gentlemen and lady thieves, Grand Terminus society burglars. Led by **Madame Séverine Lisle**, who
clocks Cash as old money in four seconds and finds his outlaw act charming. A Cover hazard and a
Chapter 7 ally for hire.
**Séverine's lines.**
1. "You hold a revolver like a fish knife, darling. Who on earth are you hiding from?"
2. "We rob the rich. It's only polite; they have the most."
3. "A gentleman thief is merely a thief who's been to dinner."

### The Hollow Jug Society (Hickory Hollows) (`chr_granny_sorrow`)
Moonshiners in the hills. Led by **Granny Sorrow**, 90, who is cheerful. Epilogue gang.
**Granny's lines.**
1. "We don't make whiskey, son. We make decisions you regret."
2. "My still's older than your railroad and it's never once been on time either."
3. "Sorrow's just my name, sugar. Joy was my sister. She was meaner."

### The Bottomfeeders (Mudcat Bayou) (`chr_ophelia`)
Swamp river-pirates on flatboats. Led by **Ophelia Gristle**, a former riverboat card dealer.
Chapter 6 rivals, then allies against Ironside.
**Ophelia's lines.**
1. "Out here the gators got a union. You go through them or you go through me."
2. "I dealt cards on the *Prosperity* for eight years. I know a rich man's tell. You got about nine."
3. "Nobody owns the bayou. The bayou owns a lot of people, though."

### The Parch Brothers (The Scorch) (`chr_elroy`, `chr_delroy`)
Desert stage robbers, **Elroy and Delroy Parch**. Elroy talks; Delroy has a fearsome reputation and has
never been heard to speak. Elroy challenges Cash to the Chapter 5 duel on Delroy's behalf.
**Elroy's lines.**
1. "My brother says you're yella. He didn't say it out loud. He don't say anything out loud. But I could tell."
2. "Noon tomorrow. Main street. Bring your gun and whatever you want carved on your stone."
3. "Delroy says that was a fair fight. Delroy nodded. That's a nod. That means fair."

---

## 8. Lawmen

### Federal Marshal Temperance Bligh (`chr_bligh`)
Head of the Territory Marshal Service task force against the Grim Particulars. Fifty, grey braid, a
lever rifle and a ledger of every crime the gang has committed, which she reads aloud at shootouts.
Honest. Doesn't know Thaddeus funds her task force until Chapter 6.
**Arc:** pursuer (Ch1 to 5), learns the truth from the Ledger (Ch6), arrests Thaddeus (Ch7, if
`ledger_delivered`). Never stops wanting to arrest Cash too.
**Sample lines.**
1. "Cash Calloway. Count one: robbery of the mail. Count two: robbery of the express. Count three: insolence, which isn't a crime, but I'm noting it."
2. "I don't care whose son you are. I care whose train you robbed."
3. "Somebody's paying for my posse, Calloway. I'd like to know who before I let them buy me."

### Sheriff Dalby "Dab" Fitch (`chr_fitch`)
Sheriff of Adequate. Loves ordinances. Has a pocket book of every town bylaw, which he amends in
pencil.
**Sample lines.**
1. "Ordinance fourteen: no evening dress before evening. That's a twenty-five-cent fine, sir."
2. "I'm not saying you robbed the payroll. I'm saying you're the kind of man who would, and that's a different ordinance."
3. "Adequate's a quiet town. It'll stay quiet. That's not a threat, it's the motto. Well, the motto's 'It'll do', but you get my meaning."

### Deputy Marshal Lyman Gage (`chr_gage`)
Bligh's deputy. Eager, gets the counts wrong, keeps the ledger for her when she's shooting.
**Sample lines.**
1. "Count four, Marshal? Or are we on five?"
2. "Marshal says throw down your guns or she'll read you the whole list."
3. "I've never seen a man rob a train in a top hat. Is that a count?"

---

## 9. Recurring strangers

Each is a short, repeatable encounter chain across the map (side-content writers: build on these).

### Mr. Gilbert Nettles (`chr_nettles`), the Man Who Is Always Being Robbed
A travelling corset salesman who has been robbed by the Grim Particulars eleven times. He has come to
enjoy it and now leaves out snacks.
1. "Oh! Is it Tuesday? I've got the cash in the left saddlebag and a pie in the right."
2. "You're getting faster, Mr. Calloway. I remember when it took you five whole minutes."
3. "My wife says I should take a different road. But then who would rob me? Strangers?"

### Mr. Ambrose Tilley (`chr_tilley`), the Photographer
A travelling photographer who always takes Cash's picture at the worst possible moment. His
photographs are collectibles and occasional Cover disasters (one shows Cash in evening dress).
1. "Hold still! Hold very still! Hold still for forty seconds while you're being shot at!"
2. "Marvellous bone structure. Have you ever sat for a portrait? You look like you've sat for a portrait."
3. "This one's going in the newspaper. Isn't that exciting? Why do you look like that?"

### Miss Opaline Fairbanks (`chr_opaline`), the Dime Novelist
Writing *Cash Calloway, Terror of the Rails* in serial instalments. Gets every detail wrong, then, in
the epilogue, gets them right. Her covers are collectibles.
1. "In my next instalment you wrestle a bear on a moving train. Have you ever wrestled a bear? No? Would you?"
2. "My readers want to know: what's your tragic secret? Consumption? Gambling? A lost love?" ("Gout," says Cash.)
3. "I've decided you're secretly a Prussian prince. It's selling wonderfully."

### Brother Mercy (`chr_mercy`), the Etiquette Missionary
A travelling preacher of good manners who is horrified by the Territory and delighted by Cash.
Dangerous to be near in front of the gang.
1. "A man who can hold a fork can hold a future, my son!"
2. "At last! A soul who knows the fish knife! Brethren, behold this outlaw!"
3. "Do not slurp, friend. The Lord hears it."

---

## 10. Love interest

Romance is optional and light. One interest, flagged `romance_clementine`.

### Lady Clementine Ashbury (`chr_clementine`)
**Cash's former fiancée** (arranged since they were six). She also ran away, a year after he did, and
became a bounty hunter. She's hunting him for the Marshal's bounty, not the agency's delivery, because
she thinks his being convicted would be "the funniest possible outcome".
**Voice:** clipped, aristocratic, unrepentant, filthy-mouthed in French. Every bit as posh as Cash and
does not hide it at all, which makes her a walking Cover disaster near camp.
**Arc:** Ch2 hunts him through the orchards; Ch3 to 5 rival and occasional partner; Ch6 helps on the
riverboat; Ch7 at his side or not, based on the flag.
**Sample lines.**
1. "Hello, Cornelius. You owe me an engagement party and four hundred dollars of bounty."
2. "We were promised to each other at six. I bit you. You cried. It was the happiest day of my life."
3. "You ran away to be poor. I ran away to be *paid*. One of us understood the frontier."

---

## 11. Horses with story roles

| id | Name | Breed (checked against `data/horses/breeds.json`) | Role |
|---|---|---|---|
| `horse_biscuit` | Biscuit (registered: *Harrowgate's Imperial Consequence*) | Akhal-Teke (`akhal_teke`), Palomino, metallic (`cream_chestnut` + `metallic`; see horses.md i.2) | Cash's mare. Brought from the Harrowgate stables when he ran. Her coat **shines like money**; Cash muddies her to look cheap. A clean Biscuit at camp is a tiny Cover slip. Her papers are in his saddlebag (a Cover item). Breeding star of Ch2. |
| `horse_turnip` | Turnip Augustine | Mustang | Hob's horse. Bites Rufus. |
| `horse_mrs_doyle` | Mrs. Doyle Catherine | Shire | Pulls the gang's chuck wagon. Unhurried. |
| `horse_sir_reginald` | Sir Reginald of Sweetbriar | Thoroughbred stallion | Ch2 stud at Sweetbriar Stud; breeding intro partner for Biscuit. |
| `horse_lancelot` | (not a horse) | pug | Lady Pennywhistle's pug. Included here because players will ask. |
