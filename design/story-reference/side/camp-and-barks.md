# OFF THE RAILS: Camp Life and Barks

Owner: story (side content). Canon: `repo-canon/bible.md` (Cover tiers, Trust, honor, Habit Checks, FOCUS),
`characters.md`, `plot.md`, `plot-additions/*.md`, and the chapter scripts in `missions/`. This file **extends**
`repo-canon/barks.json` and `jokes.md`; it does not repeat their lines. Where a mechanic belongs to another
design doc, this file uses that doc's numbers: horse bond levels 0 to 5 from `design/horses.md` §e.1, honor
bands from `design/systems.md` §5.2 (Decency), Plunkett **Interest** and Ironside **Heat** from
`side/bounties-and-wanted.md` §0, and the slow-time ability is called **FOCUS** in all dialogue (the gunplay
doc's internal name for it is "the Gilded Hour"; its pocket-watch tick is referenced in a few barks).

Salvage: the earlier draft's banter file (`story/side/banter-and-barks.md`) was mined for structures and
about thirty gag shapes (the one-spoon dinner, the cup "war wound", the nap-on-watch excuse, the polite-horse
bit, enemies learning the slow-time tell, the bark rules with position tokens, the "no wonder he's broke"
cheque gag, the depot plaque). Every name, place and line was rewritten for this canon.

Contents
1. How to read this file
2. Camp life by chapter (8 camps: conversations, chores, songs, near-slips)
3. Horse bonding: Cash and Biscuit (bond levels 0 to 5)
4. Combat barks (gang, Plunkett, Ironside, lawmen, bounty hunters, bandits)
5. Honor reactions (each gang member, five honor levels)
6. Cash's free-roam monologue
7. New characters, canon notes, counts

---

## 1. How to read this file

### 1.1 Camp conversation format
- Each ambient conversation has an id `camp_c<chapter>_<nn>` (epilogue: `camp_ep_<nn>`), a title, and a
  trigger in italics. It plays when Cash walks within about 8 m of the idle speakers (systems: camp ambient
  scheduler). Two to four lines, sometimes a short tail.
- Triggers use the CHOICE-block condition language (bible §10): `after(mission_id)`, `night`, `rain`,
  `cover_tier == 'fraying'`, `in_the_know(chr_hen)`, `trust >= 70`, `flag`.
- **Cover tiers** (bible 6.1), written as tags: `[AIRTIGHT]` 80 to 100, `[SNUG]` 60 to 79, `[FRAYING]` 40 to
  59, `[THREADBARE]` 20 to 39, `[THREAD]` 0 to 19 (Hanging by a Thread). A conversation with tier variants
  lists them as separate blocks; the scheduler plays the block for the current tier. `[THREAD]` blocks play
  only in the in-game day before a Hard Questions encounter fires (they are the warning that it is coming).
- **Trust levels** (after the reveal at the end of Chapter 5), written as tags: `[TRUST LOW]` 0 to 39,
  `[TRUST MID]` 40 to 69, `[TRUST HIGH]` 70 to 100. In the Know members (`[ITK]`) have their own lines in
  Chapters 1 to 5 and keep a softer variant afterwards.
- **Overhearing rule.** Conversations marked *(overheard)* only play if Cash is out of the speakers' line of
  sight (behind a tent, wagon or tree, or lying in his bedroll). They are how the gang "compares notes" at
  `[FRAYING]` (bible 6.1). If Cash steps into view mid-line, the speakers break off with one of the
  interruption lines at the end of each chapter's section.
- **Cover deltas in camp:** ambient conversations never move Cover by themselves. Choices inside chores do,
  and are marked with bible 6.1 sizes. Near-slips (end of each pre-reveal chapter) are systemic Cover slips.

### 1.2 Bark format (Part 4)
- **Every combat bark carries information.** It names a position, a state or an instruction. A bark that is
  only a joke is not allowed; the joke rides on top of the callout.
- `[POS]` is filled at runtime from the world tag list (for example "on the ridge", "behind the water
  tower", "in the hayloft", "by the wagon", "on the roof", "left side", "behind us", "under the trestle").
  `[N]` is a number. `[NAME]` is the nearest gang member's short name.
- Categories: **Spot** (enemy position), **Flank**, **Reload**, **Cover**, **Hurt** (low health), **FOCUS**,
  plus **Down** (enemy down), **Throw** (dynamite), **Clear**. Each speaker has at least 25.
- Lines tagged `(pre)` play before the reveal (`ch5_one_last_job`), `(post)` after it. Lines tagged `(ITK)`
  play only if that member is In the Know.
- **FOCUS tell.** When Cash enters FOCUS, his stance changes (feet in a fencer's line, off hand behind his
  back) and his pocket watch ticks. Enemies who have survived one FOCUS learn the tell and shout a warning
  (lines under each enemy group). A shouted warning costs the shouter 0.5 s of exposure: players can learn to
  shoot the shouter first.

### 1.3 Honor levels (Part 5)
Five levels for writing, mapped onto the seven Decency bands in `design/systems.md` §5.2:

| Writing level | Decency bands | Range | What the gang calls him (teasing) |
|---|---|---|---|
| **Black Hat** | Rattlesnake, Bad Penny | -100 to -36 | "the Duke of Nothing" (Pratt, low Cover only; bible 6.2) |
| **Rough** | Rough Customer | -35 to -11 | "Cash" said flatly |
| **Middling** | Fair-to-Middling | -10 to +10 | "Cash" |
| **Decent** | Decent Sort | +11 to +35 | "the Parson" (systems §5.1, teasing) |
| **Saint** | Good Egg, Living Saint | +36 to +100 | "Saint Cash" (sarcastic, fond) |

---
# 2. Camp life by chapter

---

## Chapter 1: It'll Do. Camp: Coyote Elbow

**Place:** a bend of Coyote Creek under cottonwoods, 5 km north-east of Adequate. Stations (from
`ch1_where_have_you_been`): Corny's kitchen chair on the lookout ridge, the Captain's tent and map table (a
door on two barrels), Dee's cook fire, Virgil's ledger crate, Hob's horse line, the supply wagon, Goldie's
powder tent (flagged red, far away), Cash's tent, the twins' log, Wick's rocking chair (rocks unevenly on
bare ground). Sergeant sleeps wherever Cash's boots are. Thursday the hen (from `ch1_a_different_stew`)
lives under the chuck wagon from the end of that mission.
**Mood:** summer, broke, happy. Starting Cover 70 (`[SNUG]`).

### Ambient conversations

**camp_c1_01 "Three Days"** *(first night back, after `ch1_where_have_you_been`)*
`[SNUG]` and above:
**RUFUS:** Three days. I was gone three days once. Came back with a different horse.
**HOB:** That was my horse, friend.
**RUFUS:** And you were very understanding about it.

`[FRAYING]` and below *(only reachable if the evening-dress cover story failed)*:
**RUFUS:** Three days. I was gone three days once. Came back with a different horse.
**HEN:** He came back with a different shirt. Ironed.
**RUFUS:** *(beat)* Who irons a shirt to rob a train?

**camp_c1_02 "The Door"** *(any time; the Captain at her map table)*
**PRATT:** Captain, with respect, a general plans on a table. You plan on a door.
**CAPTAIN:** A door is a table that's been somewhere, Ignatius.
**PRATT:** *(writing it down)* *Ianua mensa est.*
**CASH:** *(passing; very quietly)* ...*Ianua mensa fuit*, if it's been somewhere. *(He keeps walking.)*
*(Not a slip: Pratt doesn't hear it. At `[FRAYING]` or lower, Hen does, and the next line plays.)*
**HEN:** *(to nobody)* Past tense.

**camp_c1_03 "Wick's Chair"** *(day; Wick rocking)*
**PIP:** Wick, your chair's crooked.
**WICK:** Chair's straight. Ground's crooked. Ground's been crooked since the Territory boundary survey of 'forty-nine, which I held the chain for.
**PIP:** Did you really?
**WICK:** Only the end of it. Fella at the other end did all the walking.

**camp_c1_04 "Laundry"** *(after `ch1_a_different_stew`)*
**DEE:** *(holding up a shirt with a stick)* Whose is this? It's folded.
**LETTIE:** Folded's not a crime.
**DEE:** Folded *into a little square*, Lettie, on a *stump*, like the stump was going to take it somewhere.
**CASH:** *(from the creek)* It's mine. I've been informed about the stump.

**camp_c1_05 "Thursday"** *(after `ch1_a_different_stew`; Thursday the hen under the wagon)*
**NELL:** That hen got from the coop to the wagon in four seconds flat. Clean line. No hesitation.
**DEE:** She lays. That's all I need from her.
**NELL:** I'm just saying, if she pulled a cart—
**DEE:** She is not pulling a cart.

**camp_c1_06 "Ugly"** *(after `ch1_the_long_watch`)*
**LETTIE:** *(holding out her hand)* My repeater.
**CASH:** *(handing it back, carefully, stock first)* Ugly shoots high left.
**LETTIE:** Ugly shoots where I tell her. You just don't know how to ask.
**CASH:** Ten lanterns. Zero men. I asked fine.
**LETTIE:** *(thumbing her hat band)* I'm counting the lanterns. You're counting the men. We're both right and I'm ahead.

**camp_c1_07 "The Lantern Man"** *(after `ch1_the_long_watch`; around the fire)*
**GOLDIE:** He docks his own men fifty cents a lantern? For *lanterns*?
**VIRGIL:** It's sound practice. I'd dock for lanterns.
**GOLDIE:** You'd dock for *dark*, Virgil.
**VIRGIL:** Dark is free. That's why I'd dock for it. Nobody's charging for it yet.

**camp_c1_08 "Uncle Sam"** *(after `ch1_wages_of_sin`)*
`[AIRTIGHT]` / `[SNUG]`:
**AMOS:** "Uncle Sam won't see a cent of this." That's going in the song.
**ABSALOM:** It's a good line.
**AMOS:** It's a great line. It's got a pause in the middle. Like he was going to say something else.
**ABSALOM:** That's just how he talks. Like a man reading his own will.

`[FRAYING]`:
**AMOS:** "Uncle Sam won't see a cent of this." That's going in the song.
**HEN:** He said "Uncle" and then he stopped.
**ABSALOM:** He stopped to think of Sam.
**HEN:** Takes a while, thinking of Sam.

**camp_c1_09 "The Envelopes"** *(after `ch1_wages_of_sin`; flag `wages_delivered`)*
**DEACON:** Track camp's got its pay. Fella with the red beard is going to buy his boy boots.
**VIRGIL:** That was two hundred and eleven dollars of boots.
**DEACON:** That was two hundred and eleven dollars that was theirs already, Virgil. We just carried it.
**VIRGIL:** Then I'd like it noted we charged nothing for carriage.
*(If `wages_kept` instead:)*
**DEACON:** *(quietly, to the fire)* Fella with the red beard was going to buy his boy boots.
**VIRGIL:** Six dollars a share. Less camp.
**DEACON:** I know what it was, Virgil. I'm telling you what it was *for*.

**camp_c1_10 "Pip's Slingshot"** *(after `ch1_fine_craftsmanship`)*
**PIP:** Cash says I'm not ready for a gun.
**HOB:** He's right, friend.
**PIP:** He says a slingshot teaches *the fundamentals*.
**HOB:** Does it?
**PIP:** *(firing; something tin rings across camp; Dee shouts)* ...It teaches you where Dee is.

**camp_c1_11 "The Dentist"** *(after `ch1_cordially_invited`)*
`[AIRTIGHT]` / `[SNUG]`:
**PRATT:** Your dentist was a very well-spoken man, Cash.
**CASH:** Good dentist.
**PRATT:** Unusually tall dentist. I've never seen a dentist carry a silver tray.
**CASH:** For the teeth.

`[FRAYING]`:
**PRATT:** Your dentist was a very well-spoken man, Cash.
**CASH:** Good dentist.
**PRATT:** He left without looking at your teeth. I watched. I watched the entire time.
**CASH:** He'd seen them before.

`[THREADBARE]`:
**PRATT:** I went back to the Reasonable, Cash. Asked after your dentist. Barman said he paid for both drinks and left a tip that made the barman sit down.
**CASH:** Generous dentist.
**PRATT:** *(softly)* *Dentes mentiuntur*, Cash. The teeth are lying. *(He walks off. The Latin is correct for once. That's the threat.)*

**camp_c1_12 "Brass Band"** *(after `ch1_cordially_invited`, if Pratt witnessed the lassos)*
**GOLDIE:** A brass band, Pratt says. At a bounty hunt.
**NELL:** Bounty hunters don't bring bands. Bands are slow.
**CORNY:** *(from the ridge, not opening his eyes)* Perhaps they were very confident bounty hunters.
**NELL:** ...That's a fair point, Corny.
*(Corny's decoy: if Corny is not yet In the Know this still plays; nobody notices that it helped.)*

**camp_c1_13 "The Bishop"** *(after `ch1_trail_hands`)*
**RUFUS:** The lead steer stepped on me. Big one. They call him the Bishop.
**DEE:** Did he apologise?
**RUFUS:** Cash sang to him. After that he stepped on me *gently*.
**NELL:** It was a nice song. Low. Sort of... churchy.
**CASH:** *(from his tent)* It was a cow song. Cows like it.

**camp_c1_14 "The Lithograph"** *(after `ch1_trail_hands`; overheard)*
**RUFUS:** There was a picture in the stock office. The railroad family. Little boy in a sailor suit, scowling.
**NELL:** I only looked at the engine. Four-four-oh. Fifty-one miles an hour, opening day.
**RUFUS:** The boy looked like somebody.
**NELL:** All boys in sailor suits look like the same boy, Rufus. That's what sailor suits are for.

**camp_c1_15 "Junie Wexley"** *(after `ch1_same_time_next_week`)*
**PIP:** I asked Junie Wexley to dance. Like Cash showed me. I bowed.
**AMOS:** And?
**PIP:** She said "Pip Lockwood, are you *sick*?"
**ABSALOM:** That's a yes. In Adequate, that's a yes.

**camp_c1_16 "The Quadrille"** *(after `ch1_same_time_next_week`; night; overheard)*
`[SNUG]` and above:
**AMOS:** That tune the quartet played. Cash hums it.
**ABSALOM:** Everybody hums it. It's in the songbooks.
**AMOS:** He hums the *middle eight*. Nobody knows the middle eight.

`[FRAYING]` and below:
**AMOS:** That tune the quartet played. Cash hums it.
**ABSALOM:** He didn't just hum it. His feet did it. I saw his feet.
**AMOS:** Feet don't lie.
**ABSALOM:** Feet are the only part of a man that can't.

**camp_c1_17 "Poker Lessons"** *(after `ch1_penny_ante`)*
**VIRGIL:** He lost eleven hands in a row and won the twelfth with a pair of twos.
**LETTIE:** Lucky.
**VIRGIL:** It wasn't luck. The pot on the twelfth was the only one worth having. He *knew*.
**LETTIE:** He doesn't know what a nickel is, Virgil.
**VIRGIL:** That's what bothers me.

**camp_c1_18 "Thorne's Crossing"** *(after `ch1_penny_ante`; late night; plays straight)*
**DEACON:** She don't talk about it. So I do, now and then, so it don't go quiet altogether.
**CASH:** Does she know you tell it?
**DEACON:** She knows. *(beat)* She sits a little closer to the fire when I do.

**camp_c1_19 "The Letters"** *(after `ch1_the_mail_must_go`; if Pip did not open a letter)*
`[SNUG]` and above:
**PIP:** There was a whole sack. Two hundred and twelve letters. All to the same fella. *Master Cornelius*.
**CORNY:** *(on the ridge; a very small pause)* Mm.
**PIP:** Corny! You're a Cornelius! Somebody loves you, Corny!
**CORNY:** Certainly. My mother is very... thorough.

`[FRAYING]` and below:
**PIP:** There was a whole sack. Two hundred and twelve letters. All to "Master Cornelius".
**HEN:** Cash took the sack off you fast.
**PIP:** He said they were evidence. Of mail.
**HEN:** *(nods slowly)* That's what mail's evidence of.

**camp_c1_20 "Back So Soon"** *(after `ch1_the_mail_must_go`; if Lettie heard Pomfrey and the cover line was used)*
**LETTIE:** "Sir. Back so soon. I've drawn you a bath."
**CASH:** Train staff. They say it to everybody.
**LETTIE:** He didn't say it to me.
**CASH:** You didn't look like you needed a bath.
**LETTIE:** *(beat)* That's the nicest thing you've ever said to me and it's a lie.

**camp_c1_21 "Noble Cheekbones"** *(chapter end; the new poster nailed to the map door)*
**CAPTAIN:** Look at that, children. They've given him *bearing*.
**DEE:** They've given him a chin he hasn't got.
**HOB:** It's a kind drawing.
**CAPTAIN:** It's a *frightened* drawing. The Marshal's artist drew a man the railroad's scared of. *(She taps it.)* Step Four.
**GANG:** *(flat)* Step Four.

**camp_c1_22 "Corny Sleeps Like Cash"** *(night; both asleep; Hen on watch; overheard by no one, played if Cash wakes and lies still)*
**HEN:** *(quietly, to Sergeant)* Look at the two of them. Hands folded.
**SERGEANT:** *(thumps tail once)*
**HEN:** One of them's a liar. *(beat)* Maybe both.

### Chores (Ch1)
Chores are short interactions at camp stations. Each grants the systems reward (camp supplies, stamina,
loyalty) and plays one of its lines at random. Choices are inline and listed with Cover deltas.

**Chore c1_wood: Chop wood** *(Dee's fire)*
- **DEE:** Kindling's the little ones. You split the big ones *into* the little ones. You don't wait for the little ones to arrive.
- **CASH:** *(first swing, perfect form; the log splits clean)* Huh.
  **DEE:** Where'd you learn that?
  - Rough: **CASH:** "Chopped a lot of wood." (+0) **DEE:** "With that back? You chop like a man in a painting."
  - Refined: **CASH:** "Pruning. The— an orchard. Topiary." (Habit Check: refined / rough | -2) **DEE:** "Topi-what." **CASH:** "Bushes shaped like birds." **DEE:** *(beat)* "Chop."

**Chore c1_water: Haul water from the creek**
- **RUFUS:** *(passing with two empty buckets, soaked)* Don't stand on the green rock.
- **CASH:** *(standing on the green rock; doesn't slip)* This one?
- **RUFUS:** *(genuinely pleased)* Huh! It's only me, then. That's nice to know.

**Chore c1_horse: Muck out the horse line** *(Hob)*
- **HOB:** Forkful at a time, friend. You don't have to make it pretty.
- **CASH:** *(has stacked the muck in a neat square)*
  **HOB:** ...You made it pretty.
  - **CASH:** "Easier to count." (-2 if Pip is in earshot: he copies it at every chore for a day)
  - **CASH:** *(kicks it over)* "There." (+1, rough) **HOB:** "Now Turnip Augustine'll roll in it. Thank you. He's been bored."

**Chore c1_ledger: Hand in loot** *(Virgil's crate)*
- **VIRGIL:** Name. Item. Value. *(writing)* Cash. One silver watch. Value?
  - **CASH:** "Forty dollars." **VIRGIL:** "That's oddly exact." (-2 if `[FRAYING]` or lower)
  - **CASH:** "Is it worth a lot?" (+1) **VIRGIL:** "It's worth exactly what I say, Cash. I'll say six."
- **VIRGIL:** *(closing the book)* We're four dollars short. *(He looks at Cash's hat.)* That's a new hat. *(It's the same hat.)*

**Chore c1_watch: Take a watch on the ridge** *(Corny's chair)*
- **CORNY:** *(handing over the rifle, not opening his eyes)* Nothing to report. Two coyotes. A bird with opinions.
- **CASH:** Do you ever actually sleep up here?
- **CORNY:** *(beat)* Certainly not. I rest my eyes in a vigilant manner. It's very tiring. *(He goes down the slope and lies down in exactly Cash's position: back, hands folded.)*

### Campfire song 1: "Leave a Receipt" (the gang's working song)
*Played on any Coyote Elbow night after `ch1_wages_of_sin`; fiddle (Amos) and harmonica (Absalom), the
gang joins on the last line of each verse. Tune: a quick reel that slows for the chorus. The Captain does
not sing; she mouths "Step" on the downbeats.*

> **AMOS:** The paymaster's coach came round Coffin Bend,
> with the wages of men that he never would spend,
> **ABSALOM:** And we took it off him and we gave it them back,
> **GANG:** and we left him a note on the side of the track.
>
> **ALL (chorus):** Leave a receipt, boys, leave a receipt,
> the railroad keeps books and so do the beat,
> we'll take what you owe us and not a cent more,
> and we'll sign for it neat at the H.T. back door.
>
> **ABSALOM:** Now Virgil he counts it, and Virgil he frowns,
> **VIRGIL:** *(spoken)* Four dollars.
> **ABSALOM:** for something goes missing in all of these towns,
> **AMOS:** And Dee makes the stew and the stew's the same stew,
> **GANG:** and the Captain says Step, and we say it back too.
>
> **ALL (chorus)**
>
> **AMOS:** (slow, last verse) There's a grave on the prairie with track laid on top,
> and a woman who's waiting to make the trains stop,
> **ABSALOM:** And she don't sing this song and she don't need to sing,
> **GANG:** (quiet) 'cause she wrote the receipt for the whole blessed thing.

*Builder note: the last verse plays only after `ch1_penny_ante` (Deacon has told the story). The Captain
moves one step closer to the fire on it (animation hook), matching camp_c1_18.*

### Cash's near-slips (Ch1: small, the gang shrugs them off)
Systemic slips that can fire at Coyote Elbow (bible 6.1 sizes). Rescue lines are automatic unless the player
picks the rough prompt first.

| Slip | Delta | Rescue (Cash) | Reaction |
|---|---|---|---|
| Asks Dee whether supper is "at eight". | -2 | "Eight-ish. Dark. When it's dark." | **DEE:** "Supper's when it's ready. You're when you're hungry." |
| Lifts his hat to Thursday the hen. | -2 | "She's laying. You respect a working bird." | **NELL:** "...That's fair." |
| Calls the creek "the river" and the cottonwoods "the poplar walk". | -2 | "Poplar. Popular. Lot of trees." | **HOB:** "They're cottonwoods, friend." |
| Uses the end of his bandana to wipe a fork before eating. | -2 | "Sand." | **DEE:** "There's no sand. I wiped that fork." *(beat)* "With my apron." |
| Says "Thank you, that'll be all" to Pip after an errand. | -5 | "That'll be all... the beans. Thank you for all the beans." | **PIP:** *(delighted, at once, to Rufus)* "That'll be all." |
| Reads Virgil's ledger upside down across the crate and spots the error. | -5 | "Guessed." | **VIRGIL:** "You guessed eleven cents." |
| Ties a cravat knot in his bandana without looking. | -2 | "It's a cowhand knot." | **HOB:** "Which cowhand?" **CASH:** "A tidy one." |
| Asks if anyone has seen "the post". | -2 | "The post. The fence post. For the horse." | **CORNY:** *(from the ridge)* "Certainly no post." |

**Interruption lines** (an overheard conversation breaks off when Cash steps into view):
- **RUFUS:** "—and that's why you never eat a mushroom that's smiling. Evening, Cash!"
- **AMOS:** "Anyway." **ABSALOM:** "Anyway."
- **HEN:** *(simply stops talking and looks at him)*
- **PRATT:** "*Ergo*, the... weather. Cash! We were discussing the weather. In Latin."
- **NELL:** "Four minutes eleven. To the creek. I was timing Rufus. Hi."

---
## Chapter 2: Old Money. Camp: Applejack Orchard

**Place:** an abandoned cider orchard in Buttermilk Valley, south of Humble Pie: forty rows of gnarled
trees, a stone press house with half a roof (the cider press is a camp upgrade), a pond, a hay barn for the
horses. Harrowgate Hall's chimneys are visible from the top row. Nobody mentions this except Cash, who
mentions it by not looking.
**Mood:** green, rich, nervous. Everyone here might recognise him. Hen is watching.

### Ambient conversations

**camp_c2_01 "Drainage"** *(first night, after `ch2_greener_pastures`)*
`[SNUG]` and above:
**HEN:** Pennywhistle place. Eleven pugs. Lovely drainage.
**CASH:** Everybody knows about the pugs.
**HEN:** I wasn't asking about the pugs.

`[FRAYING]` and below:
**HEN:** Pennywhistle place. Eleven pugs. Lovely drainage. Fairweather place: "the stud, mind the gravel". Bramwell-Spry place: "they had the ballroom floor sprung".
**CASH:** I read a lot of newspapers.
**HEN:** You can't read a sprung floor in a newspaper. You have to dance on it.

**camp_c2_02 "The Bridge"** *(after `ch2_greener_pastures`; flag `dropped_bridge`)*
**GOLDIE:** Did you see it go? Did you see the middle bit go first? That's the *keystone* charge. You put the little stick where the bridge keeps its feelings.
**DEACON:** There was a farmer's wagon on the far side.
**GOLDIE:** *(quieter)* ...I saw the wagon.
**DEACON:** He'll go round by the ford. Takes him a day. *(beat)* It's a good bang, Marigold. It just has a day in it.
*(If `held_bridge` instead:)*
**GOLDIE:** We could've dropped it. One stick.
**LETTIE:** We held it. Twelve to the posse's nothing.
**GOLDIE:** *(sulking, but proud)* It's still standing. I'll know where it is. Forever.

**camp_c2_03 "Different Apples"** *(any time; Dee with a basket)*
**DEE:** Apples. Free. Hanging off trees. Rich people's country.
**HOB:** Those are cider apples, Dee. They're bitter.
**DEE:** Everything here's bitter, Hob, it's just got manners about it.
**CASH:** *(passing)* Those are Kingston Blacks. Bittersharp. You'd want a sweeter—
*(Habit Check fires if the player doesn't hit rough: refined / rough | -2. Rough line:)*
**CASH:** ...They're red. Apples. Good.

**camp_c2_04 "The Pie"** *(after `ch2_humble_pie`; if Cash ate the slice whole)*
**DEE:** You ate the whole slice. Paper and all.
**CASH:** I was hungry.
**DEE:** You chewed the paper twenty times. I counted.
**CASH:** Thorough.
**DEE:** *(beat)* My pie that good?
**CASH:** It was the best thing I've eaten in five years. *(It's true. That's why it lands.)*

**camp_c2_05 "Regional Pie"** *(after `ch2_humble_pie`)*
**PIP:** The pie talked. The big one. It said it was a regional pie.
**RUFUS:** Pies don't talk, Pip.
**PIP:** This one did. It had boots.
**RUFUS:** *(thinking it over)* I was bit by a goose with boots once. Turned out to be a man. Things are more often men than you'd think.

**camp_c2_06 "Dumpling"** *(after `ch2_blue_ribbon`)*
`[AIRTIGHT]` / `[SNUG]`:
**LETTIE:** That champion shouted "DUMPLING" at you across a whole meadow.
**CASH:** Mistook me for somebody.
**LETTIE:** He mistook you for somebody *round*.
**CASH:** I was a round child. Many children are.

`[FRAYING]` and below:
**LETTIE:** That champion shouted "DUMPLING" at you across a whole meadow.
**CASH:** Mistook me for somebody.
**LETTIE:** Then you shot his hat into a hog pen before he could finish the next word.
**CASH:** It was a provoking hat.
**LETTIE:** I've known you five years and you've never shot a hat for being provoking.

**camp_c2_07 "The Pug"** *(after `ch2_blue_ribbon`)*
**HOB:** That little dog sat on your boot for an hour.
**CASH:** Lancelot.
**HOB:** You knew its name.
**CASH:** It was on the collar. *(It wasn't on the collar. Hob saw the collar. Hob says nothing, because Hob only thinks about horses, and this was a dog. Cover unaffected.)*

**camp_c2_08 "Imperial Consequence"** *(after `ch2_the_stud_book`)*
**HOB:** I keep thinking about the Widow's book. Harrowgate's Imperial... something.
**CASH:** Common name.
**HOB:** *(stroking Biscuit)* It's not, friend. I've got twenty years of names in my book and I never thought of a name that good. *(to Biscuit)* Who named you that, then? Who'd name a horse a *consequence*?
**BISCUIT:** *(snorts; looks at Cash)*
*(If Hob read the page — disaster branch — this conversation is replaced by camp_c2_08b.)*

**camp_c2_08b "The Page"** *(only if Hob read the stud-book page; Cover just took -20)*
**HOB:** *(to Biscuit, not to Cash)* I won't say anything. You can tell him I won't say anything. *(beat)* It's a good name. You should be proud of it. *(He brushes her for a long time.)*

**camp_c2_09 "Step Four and a Half"** *(after `ch2_rent_day`)*
**CAPTAIN:** Step Four and a half, children: the Savings & Trust moved the quarter day forward so the farms pay for the Harvest Ball. We took it back.
**GANG:** *(flat)* Step Four and a half.
**PRATT:** Captain, the gang would like to know if a half-step counts towards the total.
**CAPTAIN:** Everything counts, Ignatius. That's the trouble with arithmetic. Virgil?
**VIRGIL:** It counts. *(writing)* Less the half.

**camp_c2_10 "Thrupp"** *(after `ch2_rent_day`)*
**VIRGIL:** Erasmus Thrupp. Sat two desks from me for six years. He read my columns. He said they were the cleanest in the bank.
**LETTIE:** You're proud of that.
**VIRGIL:** I am. *(beat)* He said it while we were robbing him. It's the nicest thing anybody's said to me in three years.
**LETTIE:** *(not unkind)* That's sad, Virgil.
**VIRGIL:** It's sad *and* it's accurate.

**camp_c2_11 "Benjy's Question"** *(after `ch2_the_long_furrow`; night; plays straight)*
**DEACON:** The little Ambler boy asked you if the railroad would take the house.
**CASH:** I heard him.
**DEACON:** What'd you tell him?
**CASH:** I told him I'd find out.
**DEACON:** *(long pause)* That's either the best answer or the worst one, son. I can't tell from here.

**camp_c2_12 "The Wallow"** *(after `ch2_the_long_furrow`; overheard)*
**DEACON:** Old Elias told a story at noon. The railroad boss came up the lane in 'seventy-one, asked the names of all his pigs.
**HEN:** And the boy in the sailor suit.
**DEACON:** Fell in the wallow. Came up still saluting.
**HEN:** *(beat)* Cash went red when he told it.
**DEACON:** Sun was out.
**HEN:** Sun wasn't on his neck. Sun was on his back.

**camp_c2_13 "A Gift for Houses"** *(after `ch2_casing_the_hall`)*
**CAPTAIN:** He walked that park wall like he was born to it. Knew where the dogs would be. Knew the gardener's hours.
**PRATT:** Some men are natural burglars, Captain. It's in the shoulders.
**CAPTAIN:** He's got burglar's shoulders?
**PRATT:** He's got *somebody's* shoulders.

**camp_c2_14 "The Duke of Marmalade"** *(after `ch2_half_day`)*
**PRATT:** I was a valet for an afternoon. To the Duke of Marmalade.
**GOLDIE:** Is that a real duke?
**PRATT:** He is now. I lost four hands of whist to a footman and the Duke paid. *(beat)* The Duke is Cash.
**CASH:** The Duke tipped the footman. You'd cheated him.
**PRATT:** You see? A natural aristocrat. It's frightening how fast he picked it up.

**camp_c2_15 "The Toast"** *(after `ch2_half_day`; if Cash drank to "the young master, wherever he is")*
**PRATT:** You drank to the young master. The servants' toast.
**CASH:** Free beer.
**PRATT:** You drank to him like you were sorry for him.
**CASH:** Somebody should be.

**camp_c2_16 "Prices"** *(after `ch2_harvest_ball`; Pratt reading his list by the fire)*
**PRATT:** The vase: four hundred. The champagne tower: eleven hundred. The ice swan: "that was a wedding gift, nine". I have twenty-three entries.
**NELL:** Why'd he know all that?
**PRATT:** That is the question I have written at the top.
**CASH:** *(from the dark)* Auctioneer. I was an auctioneer.
**PRATT:** *(writing)* *Item twenty-four: was an auctioneer.*
*(At `[THREADBARE]` and below, Pratt adds:)* **PRATT:** There's no twenty-five, Cash. I'm saving it. For when you tell me.

**camp_c2_17 "The Lady of the House"** *(after `ch2_harvest_ball`)*
`[AIRTIGHT]` / `[SNUG]`:
**AMOS:** The lady of the manor walked right up to him.
**ABSALOM:** Asked if they'd met.
**AMOS:** He said no. Then she said—
**ABSALOM:** "Pity. You look like someone who'd write to his mother."
**AMOS:** It's going in. Verse two. She wept.
**ABSALOM:** She didn't weep.
**AMOS:** She looked like she was going to weep *later*.

`[FRAYING]` and below *(overheard)*:
**AMOS:** The lady of the manor walked straight across the ballroom to him. Past forty people.
**ABSALOM:** Rich ladies don't cross rooms. Rooms cross to them.
**AMOS:** She crossed it.
**ABSALOM:** *(slowly)* Like she'd lost something and found it.

**camp_c2_18 "Clementine"** *(after `ch2_clementine`; if Pip saw her)*
**PIP:** The lady with the lasso called you *Cornelius*.
**CORNY:** *(turning his head)* Yes?
**PIP:** Not you, Corny.
**CORNY:** *(settling back)* Certainly. Wrong Cornelius. Happens all the time. *(Corny decoy: +5 if Corny is In the Know, else 0.)*

**camp_c2_19 "Graduation Day"** *(after `ch2_finishing_school`)*
**PIP:** I learned thirty-three forks.
**DEE:** We have one fork.
**PIP:** I know. I learned which one it is. It's the outside one. It's always the outside one.
**DEE:** *(handing him the fork)* Eat.
**PIP:** *(working from the outside in, of one fork)* ...Yes, ma'am.

**camp_c2_20 "The First Real Bullets"** *(after `ch2_a_civic_donation`; plays straight; if Hob was wounded)*
**HOB:** *(arm in a sling, brushing Turnip one-handed)* No net, friend. No invitation. They just shot.
**CASH:** I know.
**HOB:** Who sends men that don't say good evening first?
**CASH:** *(long pause)* Somebody who doesn't need me to arrive.

**camp_c2_21 "Step Zero"** *(after `ch2_hard_cider`)*
**CAPTAIN:** *(dropping coins into the coffee can without looking at Cash)* Step Five: cider. It'll be bad. We'll sell it to the Grange anyway.
**CASH:** And Step Zero?
**CAPTAIN:** I told you not to ask me twice.
**CASH:** That was once.
**CAPTAIN:** *(beat)* Then you've got one left. Don't spend it here.

**camp_c2_22 "The Twentieth"** *(after `ch2_hard_cider`; the last night before `ch2_orchard_fire`; plays straight)*
**DEE:** Tomorrow's the twentieth.
**DEACON:** It is.
**DEE:** I'm making a lot of stew.
**DEACON:** In case.
**DEE:** In case it's the last stew here. *(beat)* It'll be the same stew. I just want it to be a lot of it.

### Chores (Ch2)

**Chore c2_press: Work the cider press** *(after the press upgrade; Captain or Dee)*
- **DEE:** Turn it slow. You turn it fast, you get pips in it. Pips make it taste of almonds and death.
- **CASH:** *(turning; sniffing the must)* This'll be sharp. You'll want to rack it off the lees in a fortnight—
  - Habit Check: refined / rough | -2. Rough line: "...It'll be cider. It'll go in a jug."
  - **DEE:** *(watching him)* "Rack it off the lees." *(beat)* I worked in a kitchen once with a man who said that. He wore a white jacket. *(She goes back to the press.)*
  *(Sets `dee_heard_lees`; feeds Dee's In the Know reveal. No extra Cover cost.)*

**Chore c2_pick: Pick apples** *(any row)*
- **RUFUS:** *(up a ladder)* Don't stand under me, Cash.
- **CASH:** *(steps aside; the ladder, Rufus and a basket come down exactly where he was)*
- **RUFUS:** *(flat on his back, in apples)* See? Good advice. I'm full of it.

**Chore c2_horses: Rub down the horses after a ride** *(Hob, hay barn)*
- **HOB:** Biscuit's coat comes up shiny no matter what you do. That's a lot of good feeding, some years back.
  - **CASH:** "She's had a hard life." (+1) **HOB:** "She's had a hard *five* years, friend. Before that she had a pillow."
  - **CASH:** *(muddying her flank with a handful from the pond)* (+2) **HOB:** "...Why'd you do that?" **CASH:** "Flies." **HOB:** *(looks at the clean pond water, the total absence of flies)* "Flies."

**Chore c2_lessons: Pip's reading lesson** *(Pratt's slate, after the school corner upgrade)*
- **PRATT:** *A* is for *Aqueduct*. *B* is for *Brucellosis*. These are the important letters.
- **PIP:** Cash says *A* is for *Apple*.
- **PRATT:** Cash is a man of the people and has a man of the people's alphabet. We are building an *education*, Pip.
- **CASH:** *(passing)* Pip. *A* is for *Aqueduct*. Listen to Pratt.
  *(+2 loyalty with Pratt. If Pratt is later In the Know, this chore becomes Cash's night lesson for Pratt; see Ch4.)*

### Campfire song 2: "Applejack" (a pressing song)
*Sung at the press house with the cider press as percussion (a turn per line). Absalom leads; Amos
refuses to play, then plays. After `ch2_harvest_ball` the gang sings it once with the silver laid out on a
blanket. It is never sung again after the fire.*

> **ABSALOM:** Turn the screw and press the fruit,
> **GANG:** *(turn)* applejack, applejack,
> **ABSALOM:** rich man's tree and a poor man's boot,
> **GANG:** *(turn)* bring it back, bring it back.
>
> **AMOS:** Rich man planted, then he moved away,
> left the apples on the bough to sway,
> **ABSALOM:** apples didn't care whose name was on the deed,
> **GANG:** they fell for anybody in need.
>
> **ALL:** Oh, the cider's sour and the cider's strong,
> and the orchard's ours for the length of the song,
> and if they come for the trees in the morning light,
> we'll have drunk it all by tonight.
>
> **DEE:** *(spoken, from the pot)* You'll have drunk it all by *nine*.
>
> **AMOS:** Silver on the blanket, silver on the grass,
> forty-one forks and a big glass glass,
> **ABSALOM:** *(spoken)* "Glass glass"?
> **AMOS:** *(spoken)* It was a very glass glass. Cash said.
> **GANG:** *(turn)* applejack, applejack.

*Builder note: the "forty-one forks" verse plays only after `ch2_harvest_ball`. If `[FRAYING]` or lower,
the gang looks at Cash on "Cash said" for one beat (animation hook, no Cover change).*

### Cash's near-slips (Ch2: closer calls; Hen and Pratt keep lists)

| Slip | Delta | Rescue | Reaction |
|---|---|---|---|
| Names the Hall's chimneys in order ("library, the long gallery, the nursery wing"). | -5 | "Looks like a library chimney. Got books smoke." | **HEN:** "What colour's book smoke?" |
| Takes off his hat when the Hall's church bell rings across the valley. | -2 | "Hot." | **LETTIE:** "It's October." |
| Corrects Rufus: "Sweetbriar Stud, not Sweetbriar *Stables*. They're particular." | -2 | "Heard Hob say it." | **HOB:** "I said 'the stud place', friend." |
| Gives a stranded tinker exact directions to the Grange Hall "past the Fitzwalter-Vane lodge gates, left at the obelisk". | -5 | "There's an obelisk. You can't miss an obelisk." | **PRATT:** *(writing)* "Knows the obelisk." |
| Hums the Harrowgate Quadrille while sharpening his knife within sight of the Hall. | -2 | *(stops humming)* | **AMOS:** *(picks up the tune on the fiddle without thinking; Absalom kicks him)* |
| Asks Dee if the cider will be "served with the cheese". | -2 | "...Is there cheese. I'm asking if there's cheese." | **DEE:** "There's no cheese." **CASH:** "Then no." |
| Tells Pip the gardener's boy at the Hall "lights the fireworks from the island at ten". | -5 | "It's on the handbill." | **PIP:** *(checks the handbill)* "It doesn't say the island." |
| Calls Lady Pennywhistle "Aunt Effie" under his breath at the Blue Ribbon cup presentation. | -5 (if a gang member is within 5 m) | "Aunt... effing. Effing hot day." | **LETTIE:** "That's not a word." **CASH:** "It's a Buttermilk word." |

**Interruption lines:**
- **HEN:** "—resoled twice, so two winters at least. Cash." *(nods)*
- **PRATT:** "*Item twenty*— Cash! The apples. We were itemising the apples."
- **AMOS:** "—and then she *crossed the*— cider. She crossed the cider. It's a song." **ABSALOM:** "It's a verse."
- **DEE:** "Sit. Eat. They were talking about you. Now they're not."

---
## Chapter 3: Tall Timber. Camp: Sawdust Hollow

**Place:** an abandoned logging camp in the Whisperpines: a long bunkhouse with a sagging roof, a cookhouse
(the salvaged stove is a camp upgrade: "the previous owners left in a hurry; I'm told it was a bear"), a
blacksmith's lean-to, a sawdust pile the size of a church that Pip slides down, and a spur of the logging
railway where Nell parks the stolen Shay No. 9 *Molasses* at night. Deacon lies in a cot on the
bunkhouse porch, convalescing from the orchard. Corny's lookout is a stump with a ladder.
**Mood:** dark, damp, ambitious. The Captain is planning the biggest job of their lives. Deacon is quiet.
Virgil starts counting Cash.

### Ambient conversations

**camp_c3_01 "The Porch"** *(first night; Deacon in his cot)*
**DEACON:** That reminds me of a man I knew. Got shot in an orchard.
**LETTIE:** That's you. That was last week.
**DEACON:** I'm getting to the good part.
**LETTIE:** What's the good part?
**DEACON:** He lived. *(beat)* I'm still working out the rest.

**camp_c3_02 "Cotillions"** *(after `ch3_splinter`)*
`[SNUG]` and above:
**PIP:** *(on a log in the creek, arms out, doing a waltz step)* Look! Look! I'm Cash!
**HOB:** You'll fall in, friend.
**PIP:** Cash didn't fall in! He went one-two-three, one-two-three, and the logger went in!
*(Pip falls in.)*
**HOB:** *(fishing him out)* One-two-splash.

`[FRAYING]` and below:
**PIP:** *(on a log, waltzing)* Look! I'm Cash!
**PRATT:** *(watching closely)* Pip. Again. Slower. *(Pip does it again.)* ...That is a box step, Hob. That is a ballroom box step.
**HOB:** Is that bad?
**PRATT:** It's *specific*.

**camp_c3_03 "Economics"** *(after `ch3_company_town`)*
**CASH:** It's a promise to pay you in more of itself.
**DEACON:** Now you're getting it.
**CASH:** Who thought of that?
**DEACON:** Somebody very clever, son. With a lot of paper and nobody to answer to.
**CASH:** *(quietly)* I'd like to meet him.
**DEACON:** No you wouldn't.

**camp_c3_04 "Step Six and a Half"** *(after `ch3_company_town`)*
**CAPTAIN:** Step Six and a Half, children. The scrip store, emptied, handed out, a receipt nailed to the door.
**GANG:** *(flat)* Step Six and a Half.
**NELL:** Where's Step Six?
**CAPTAIN:** We're coming back to it.
**NELL:** You can't come *back* to a step.
**CAPTAIN:** You can if you're the one counting.

**camp_c3_05 "The Banner"** *(after `ch3_flume_ride`; if Pip read the banner and the "different Harrowgate" line was used)*
**PIP:** It said WELCOME HOME MR. HARROWGATE.
**CASH:** Different Harrowgate.
**PIP:** How many are there?
**CASH:** Lots. It's a common name back east. Like Smith. There's Harrowgate the blacksmith. Harrowgate the miller.
**PIP:** *(delighted)* Is there a Harrowgate the outlaw?
**CASH:** *(beat)* Not yet.

**camp_c3_06 "Knees Soft"** *(after `ch3_flume_ride`)*
**RUFUS:** I rode a log down the flume once. On purpose, this time.
**GOLDIE:** How'd it go?
**RUFUS:** The log went down the flume. I went down the mountain. We met at the bottom. *(beat)* There was a lady on a log shouting "knees soft". Lovely lady. Very encouraging.

**camp_c3_07 "The Salute"** *(after `ch3_the_timetable`; if Pratt saw the salute)*
**PRATT:** The stationmaster saluted you.
**CASH:** Old soldier. They salute anything. Coats. Trees.
**PRATT:** He saluted you and went back to *bed*, Cash. A man who catches a burglar in his office does not go back to bed. He goes back to bed when the burglar *outranks* him.

**camp_c3_08 "Church"** *(after `ch3_footplate`)*
**NELL:** Don't talk to me. I'm still in church.
**HOB:** It's been two days, friend.
**NELL:** I'll come out when I'm ready. *(beat)* Cash said she'd prime if I over-filled her. She didn't. Because I *didn't over-fill her*. Because he *told* me.
**HOB:** How'd he know?
**NELL:** Don't care. Don't care. I drove a train, Hob.

**camp_c3_09 "Molasses"** *(any night; the Shay parked on the spur)*
**NELL:** *(sitting on the cab step)* Goodnight, Molasses.
**GOLDIE:** You're saying goodnight to an engine.
**NELL:** She's had a long day.
**GOLDIE:** *(pause; then, to the dynamite crate beside her)* Goodnight, sticks.

**camp_c3_10 "Corny, Privately"** *(after `ch3_corny_on_watch`; ITK; Cash and Corny alone at the lookout stump)*
*(tone: `corny_tone_friend`)*
**CORNY:** I've drafted a report, sir. Cash.
**CASH:** Saying what?
**CORNY:** "Subject observed eating stew. Subject appeared happy. Recommend continued observation." *(beat)* I'm not going to send it. I just like writing it.
*(tone: `corny_tone_conspirator`)*
**CORNY:** Pratt's started a list. I've added three things to it that never happened. He's very confused about a duck.
*(tone: `corny_tone_frightened`)*
**CORNY:** I'm sorry, sir. I'm so sorry. *(beat)* Did the Captain look at me at supper? She looked at me. She looks at everyone. She looked at me *longer*.

**camp_c3_11 "Two Corneliuses"** *(after `ch3_corny_on_watch`; ITK)*
**CAPTAIN:** *(calling across camp)* Cornelius!
**CASH and CORNY:** *(both heads turn)*
**CORNY:** *(at once, standing)* Captain.
**CASH:** *(at once, sitting back down)* Thought you said "Cash, there's coffee".
**CAPTAIN:** *(looking at both of them)* ...There is coffee. Somebody have it.

**camp_c3_12 "Rope"** *(after `ch3_the_walkout`; plays straight)*
**HOB:** They stopped issuing new rope in June.
**LETTIE:** I know.
**HOB:** Rope's eleven cents a fathom. I priced it. Forty metres of rope is four dollars, near enough.
**LETTIE:** *(beat)* Four dollars.
**HOB:** That's what a man was short.

**camp_c3_13 "Flapjack"** *(after `ch3_the_walkout`)*
**DEE:** That logging-camp cook. Flapjack.
**PIP:** He said your stew was very good.
**DEE:** He said "tell her it's very good and I hate her". I heard him. I was standing *right there*.
**PIP:** Is that bad?
**DEE:** *(stirring, pleased)* It's the best review I ever got.

**camp_c3_14 "The Eulogy"** *(after `ch3_the_walkout`; if Cash spoke at the funeral; overheard)*
`[SNUG]` and above:
**LETTIE:** He spoke well. At the funeral.
**HOB:** He did, friend. Short.
**LETTIE:** Ragna thanked him in Norwegian. He nodded like he understood.

`[FRAYING]` and below:
**LETTIE:** He spoke well. At the funeral.
**HEN:** He spoke like a man who's been to a lot of funerals in a cathedral.
**LETTIE:** He's been to funerals.
**HEN:** He waited for the organ. There was no organ.

**camp_c3_15 "A Duchess"** *(after `ch3_inside_woman`; if Cash blamed "Cornelius" on Corny and Corny is ITK)*
**GOLDIE:** Corny! Corny's engaged to a *duchess*!
**CORNY:** *(very calmly)* Certainly. The Duchess of... Furlong. We were promised as infants. She bit me. I cried.
**LETTIE:** *(looking at Cash, not Corny)* She bit *you*.
**CORNY:** Very hard. Here. *(He points at his own arm. It's the arm Cash would point at.)*
*(Corny decoy +5, once.)*

**camp_c3_16 "Gout"** *(after `ch3_the_bear_facts`; flag `opaline_secret_gout`)*
**PRATT:** Miss Fairbanks's serial arrived. "Cash Calloway's tragic secret is GOUT."
**CASH:** It flares up.
**PRATT:** Gout is a rich man's disease, Cash. It's in volume G. "A disease of port and pheasant."
**CASH:** *(beat)* I've had a lot of pheasant. Robbed. Robbed a lot of pheasant.
*(If she printed "the Prussian Prince theory" instead: no line; Cover +5 decoy fires when the gang reads it, see `ch3_the_bear_facts`.)*
**GOLDIE:** *(reading the Prussian version aloud)* "...a PRINCE of PRUSSIA!" Cash, are you a prince?
**CASH:** Of Prussia.
**GOLDIE:** *(crumpling with laughter)* Of PRUSSIA!

**camp_c3_17 "The First-Class Passenger"** *(after `ch3_places_everyone`)*
**AMOS:** The actor cast Cash as a guard. Then he watched him walk and made him First-Class Passenger.
**ABSALOM:** And cast Pip as the Heir.
**AMOS:** Pip was *good*.
**ABSALOM:** Pip did Cash. Pip did Cash's walk and Cash's napkin and Cash's "after you".
**AMOS:** *(beat)* So Cash plays the Heir.
**ABSALOM:** Through Pip.
**AMOS:** That's theatre.

**camp_c3_18 "He Laughed"** *(after `ch3_places_everyone`; plays almost straight)*
**DEE:** He laughed. Deacon. When Mrs. Doyle wouldn't trot and the outhouse fell off.
**CAPTAIN:** First time since the orchard.
**DEE:** I heard it from the cookhouse. *(beat)* I put the ladle down.
**CAPTAIN:** That's Step Seven, then. Make Deacon laugh. The train is just the money.

**camp_c3_19 "Alive Not Required"** *(after `ch3_night_shift`; Cash and Goldie by the dynamite crate; plays straight with one undercut)*
**GOLDIE:** You went white up that pole. Like the telegraph said something.
**CASH:** Ironside chatter. Orders.
**GOLDIE:** You can read that tapping?
**CASH:** *(beat)* Bits.
**GOLDIE:** *(cheerful, quieter)* Well, if anybody's ordering anything about you, they'll have to order it through me. And I'm *very* hard to order things through. I'm deaf.

**camp_c3_20 "The Sole"** *(after `ch3_gilded_comet`)*
**RUFUS:** A waiter on the train asked if I'd be dining. In the middle of the gunfight.
**NELL:** What'd you say?
**RUFUS:** I said yes! There was a sole! I've never been asked if I'd be dining. *(beat)* Then the car came off. But I was *asked*.

**camp_c3_21 "Face to the Wall"** *(after `ch3_gilded_comet`)*
`[SNUG]` and above:
**AMOS:** He turned a man's portrait face to the wall. In the middle of the fight.
**ABSALOM:** Why?
**AMOS:** Don't know. Doesn't rhyme.
**ABSALOM:** It rhymes with nothing because it's TRUE.
*(Callback to `joke_ballad_03`; the twins rehearse the verse.)*

`[FRAYING]` and below *(overheard)*:
**AMOS:** He turned a portrait to the wall mid-fight.
**HEN:** What was it of?
**AMOS:** Didn't see. Young fella. Good coat.
**HEN:** You don't stop in a gunfight to turn a stranger round.
**ABSALOM:** You might if he was looking at you funny.
**HEN:** *(beat)* Or looking at you *the same*.

**camp_c3_22 "The Deed"** *(after `ch3_receipts`; the Captain alone at the fire; plays completely straight; no joke)*
**CAPTAIN:** *(to Cash, without looking up from the deed)* Jacob's under the eleven-ten to Grand Terminus.
**CASH:** I know.
**CAPTAIN:** "Approved by the Chairman." Empty line. *(beat)* He didn't even sign it. They took it and nobody even signed.
*(Cash may sit. If he sits, she lets him stay. Nothing else is said. The fire is allowed to be the last sound.)*

**camp_c3_23 "Three Initials"** *(after `ch3_receipts`; Virgil at his ledger; overheard)*
`[FRAYING]` and above:
**VIRGIL:** *(to himself)* C. P. H. Cash Pays Half.
**PRATT:** *(passing)* What are you mumbling?
**VIRGIL:** I'm adding. *(beat)* I've never seen him pay half of anything.

`[THREADBARE]` and below:
**VIRGIL:** C. P. H. *(turns pages back)* Ch... P... H.
**PRATT:** What are you looking for?
**VIRGIL:** Something I read once. At the bank. *(closes the ledger)* Nothing. We're four dollars short.

**camp_c3_24 "The V"** *(after `ch3_hollow_logs`)*
**HOB:** Virgil had a branding iron made. A "V". For the ledger, he said.
**HEN:** When?
**HOB:** Before Splinter.
**HEN:** *(beat)* Before we needed to brand anything.

**camp_c3_25 "Count Ten"** *(after `ch3_sawmill`; if Cash freed Bligh, flag `bligh_owes`)*
**LETTIE:** You pulled the Marshal out from under a log carriage.
**CASH:** She was in the way.
**LETTIE:** She was in the way *of the saw*, Cash.
**CASH:** She reads us our charges. Who'd read them?
**LETTIE:** *(the smallest smile)* Count eleven: saving a Marshal. Not a crime. Noting it.

### Chores (Ch3)

**Chore c3_stove: Light the cookhouse stove** *(after the stove upgrade)*
- **DEE:** Paper, kindling, one log. Then you leave it alone.
- **CASH:** *(arranges kindling in a perfect lattice; it lights first time)*
- **DEE:** *(narrowing her eyes)* That's how they lay a fire in a big house. So the maid doesn't get her cuffs black.
  - **CASH:** "Is it?" (deflect, 0) **DEE:** "You know it is." *(She doesn't say anything else. `dee_knows` grows another inch.)*
  - **CASH:** *(kicks the lattice so it collapses; it still burns)* "Or like that." (+1, rough) **DEE:** "Or like that."

**Chore c3_saw: Two-man saw with Hob** *(sawbuck by the bunkhouse)*
- **HOB:** Pull, friend. Don't push. The saw pushes itself.
- **CASH:** *(falling into a perfect rhythm)* One-two-three, one-two-three—
- **HOB:** It's a two-man saw. It's one-two.
- **CASH:** ...One-two. *(Habit Check: refined / rough | -2. The refined action keeps waltz time and the saw binds; the rough action keeps Hob's time.)*

**Chore c3_deacon: Sit with Deacon** *(his cot; replaces "bring Deacon his meal")*
- **DEACON:** You don't have to sit with me, son.
- **CASH:** I'm not. I'm sitting near you. Different thing.
- **DEACON:** That reminds me of a man I knew. Sat near a fella for a month. Never once with him.
- **CASH:** Was it you?
- **DEACON:** *(eyes closed)* I'll get to it.
*(Loyalty +1 with Deacon per sitting, cap 3 per chapter. Each sitting plays one of four Deacon anecdotes, each cut off before the end.)*

**Chore c3_pip: Help Pip down from the sawdust pile**
- **PIP:** *(at the top)* I'm stuck!
- **CASH:** Slide.
- **PIP:** Cash says a gentleman never slides!
- **CASH:** I never said that.
- **PIP:** You *look* it!
  - **CASH:** *(slides down the pile himself, ruining his coat)* "There. Gentleman." (+2, rough) *(Pip slides after him, screaming happily.)*

### Campfire song 3: "Hush Creek" (a logging song, learned from Camp Nine)
*The twins learned it from Flapjack's crew after `ch3_the_walkout`. Fast, stamping, like a crosscut saw.
The last verse is slow and is played straight; nobody sings along with it except Deacon, from his cot.*

> **AMOS:** Oh the timber's tall on the Whisperpines,
> and the bosses pay in paper,
> **ABSALOM:** you can't eat paper, you can't drink paper,
> **GANG:** but you can light your pipe with the paper.
>
> **ALL:** Down the Hush, down the Hush,
> ride the log and don't you rush,
> if the river wants you, let it ask,
> and if the boss wants you, let him ask first.
>
> **ABSALOM:** Now the company said "the rope'll hold",
> and the company sold the rope,
> **AMOS:** and the company bought another rope
> **GANG:** but they bought it for the company's hope.
>
> **ALL (chorus)**
>
> **DEACON:** *(alone, from the porch, slow)* Thirty-one men on the Widowmaker,
> and an old man read their names,
> and he paid the widows out of his own pocket,
> and the bridge was never the same.

*Builder note: the Deacon verse only plays after `ch3_night_shift` (Halvard's story). Cash's idle animation
during it: he takes his hat off. If any gang member is within 3 m at `[FRAYING]` or lower, Hen looks at the
hat. No Cover delta.*

### Cash's near-slips (Ch3: the slips turn private; Corny starts covering)

| Slip | Delta | Rescue | Reaction (Corny decoy where ITK) |
|---|---|---|---|
| Recites *CELERITAS ET FIDES* under his breath while cleaning his revolver. | -5 | "Something on a crate." | **CORNY (ITK):** "It's on the crates of dynamite, Goldie, isn't it?" **GOLDIE:** "Is it? Oh, I never read the crates." (decoy +5) |
| Taps out Morse on his cup while thinking (the gang can't read it; free per Ch3 canon). | 0 | — | **HEN:** "You're tapping." **CASH:** "Nervous." **HEN:** "In a pattern." |
| Signs a pinned note to Dee "C." with a flourish. | -2 | "C for Cash." | **DEE:** "With a tail?" |
| Says "the Comet's dining car does a passable sole" while planning. | -5 | "So I've read." | **PRATT:** "Read where?" **CASH:** "On a menu. That blew past." |
| Stands for the Captain at the map table every time she enters the bunkhouse. | -2 | "Leg's asleep." | **CAPTAIN:** "Both legs, every time, Cash?" |
| Knows the Widowmaker's length "to the yard". | -5 | "Halvard said." | **CORNY (ITK, before Halvard):** "I said, sir. I measured it. On watch." (decoy +5) |
| Corrects Pratt's *"veni, vidi, vamoose"* to *"vici"* while half-asleep. | -5 | *(snores)* | **PRATT:** *(very quietly)* "Asleep, he knows the perfect tense." |
| Hands his coat to Corny when he walks into the bunkhouse, as if to a footman. Corny takes it. | -2 | — | **CORNY (ITK):** *(hangs it up as if it's normal)* "Shall I hang yours too, Pratt?" **PRATT:** "...Yes, thank you, Corny." (decoy, +2) |

**Interruption lines:**
- **VIRGIL:** "—carrying the one. Cash. We're four dollars short."
- **HEN:** "—and the boots. Evening."
- **PRATT:** "*Quod erat*— Cash! Nothing. *Erat*. It was nothing."
- **CORNY (ITK):** *(loudly, to whoever was talking)* "Certainly the most interesting thing about birds is their feet."

---
## Chapter 4: The Deep Dark. Camp: Frostbite Ridge

**Place:** the derelict Hollerhorn Reduction Co. No. 3 stamp mill (closed 1881) on a shelf above Pickaxe:
a tall timber mill house with forty silent stamps in a row, two salvaged stoves (camp upgrade: "one for us,
one for Corny to sleep against"), the ore bins as bunks, Frostbite Tarn below, the ice fall above. Its last
watchman, Caleb Quarle, unpaid since 1881, still lives in the assay shed and is treated as furniture with
opinions. Old Wick's 1859 dugout is a short walk east.
**Mood:** cold, enclosed, paranoid. People from his old life multiply. Hen confronts him. Everyone is
huddled together, so everyone overhears everything.

### Ambient conversations

**camp_c4_01 "The Bell"** *(after `ch4_cold_comfort`)*
**RUFUS:** When we got here, Cash stood by the cold stove looking up at the wall.
**HOB:** Looking for what, friend?
**RUFUS:** He said, "Is there a bell?"
**HOB:** *(beat)* For what?
**RUFUS:** I don't know! I said "for the fire?" and he said "yes" and then he said "no" and then he lit it.

**camp_c4_02 "Caleb"** *(any time; Caleb Quarle at the assay shed)*
**CALEB:** Company owes me twelve years' wages.
**VIRGIL:** At what rate?
**CALEB:** Dollar a day.
**VIRGIL:** *(already working it)* Four thousand three hundred and eighty, less Sundays, plus leap days. Have you written to them?
**CALEB:** Every Christmas.
**VIRGIL:** *(with real feeling)* Good man. Keep the copies.

**camp_c4_03 "W. 1859"** *(after `ch4_cold_comfort`)*
**PIP:** Wick, there's your letter carved over that dugout door. W. 1859.
**WICK:** Course there is. I carved it.
**PIP:** So your stories are *true*?
**WICK:** Which stories?
**PIP:** All of them!
**WICK:** *(beat)* Lord, I hope not. Some of them I was drunk for.

**camp_c4_04 "Whose Hands"** *(after `ch4_cold_comfort`; Deacon feverish; night; plays straight)*
**DEACON:** *(half asleep)* Tall fella. Shook my hand. Knew my name.
**DEE:** *(warming his hands)* Hush.
**DEACON:** I hated him more for it, Dolores. Isn't that a thing.
**DEE:** *(not looking at Cash, who is in the doorway)* It's a thing. Go to sleep.

**camp_c4_05 "Defrocked"** *(after `ch4_pickaxe`; if Pratt's "defrocked professor" decoy fired)*
**PRATT:** *(to the whole mill, triumphant)* A *professor*! I've had it all wrong! He was a professor, children, and they *defrocked* him!
**GOLDIE:** What's defrocked?
**PRATT:** They take your frock.
**GOLDIE:** *(to Cash, sympathetically)* Oh, Cash. Your *frock*.
**CASH:** It was a nice frock.
*(Cover +5 decoy already applied in mission; this is the gang hearing about it.)*

**camp_c4_06 "The Vocative"** *(after `ch4_pickaxe`)*
`[SNUG]` and above:
**PRATT:** The engineer kept shouting "Salve, Corneli". At *you*.
**CASH:** He meant Corny.
**CORNY:** *(from the stove)* He did. Old friend. Very fond of me. Certainly.
**PRATT:** Corny, you've never been to Pickaxe.
**CORNY:** He's... a correspondent.

`[FRAYING]` and below:
**PRATT:** "Salve, Corneli." That's the vocative of *Cornelius*, Cash.
**CASH:** Is it.
**PRATT:** I've been practising it. *Corneli. Corneli.* It's a lovely word. It sounds like somebody's being called home for supper.

**camp_c4_07 "Nine Grievances"** *(after `ch4_the_grievance`; plays straight)*
**LETTIE:** Docked for lamp oil. Docked for the ride in the cage. Docked for the fan on Sundays.
**CAPTAIN:** And the scales.
**LETTIE:** One in eight. *(beat)* Cash went quiet in the weigh-house. Quieter than usual.
**CAPTAIN:** He's a quiet man.
**LETTIE:** He was quiet like he was doing sums. *Big* ones.

**camp_c4_08 "Who Owns It"** *(after `ch4_the_grievance`; overheard; `[FRAYING]` or lower only)*
**HEN:** The miner asked who really owns the mine.
**LETTIE:** The railroad. It said on the notice.
**HEN:** Cash knew the percentage.
**LETTIE:** He reads things.
**HEN:** It wasn't on the notice.

**camp_c4_09 "Snow Tracks"** *(after `ch4_snow_tracks`)*
*(if Hen confessed to: `in_the_know(chr_hen)`)*
**HEN:** *(handing Cash a cup at the stove, quietly)* Took you long enough.
**CASH:** You knew.
**HEN:** I know your boots. I didn't know your *name*. *(beat)* It's a long name.
**CASH:** It gets longer at the end.
*(if Cash lied: `hen_lied_to`)*
**HEN:** *(handing him a cup; looking at the fire)* Cold out.
**CASH:** It is.
**HEN:** *(nothing more; she sits a little further away than she used to)*
*(if `hen_ask_in_spring`)*
**HEN:** *(handing him a cup)* It'll be spring somewhere eventually.
**CASH:** Not up here.
**HEN:** No. *(beat)* I'll wait for down there.

**camp_c4_10 "Two Plunketts, East Ridge"** *(after `ch4_snow_tracks`; ITK Hen; any morning)*
**HEN:** *(passing Cash, not stopping)* Three Plunketts on the ice fall. One's roped to the other two. One has a picnic basket.
**CASH:** Thank you.
**HEN:** One's hanging upside down. I'd leave it an hour. He's fine. He's singing.

**camp_c4_11 "Nothing to Hide"** *(after `ch4_avalanche_season`; Rufus wrapped in every blanket; plays straight then undercuts once)*
**RUFUS:** I meant it. What I said under the rock.
**CASH:** I know.
**RUFUS:** Nothing's ever gone right enough for me to have anything to hide. *(beat)* But if it ever does, Cash, I'll hide it *so* well.
**CASH:** I'll help.
**RUFUS:** *(happily)* I know you will. You're good at it.
*(Cash's face, one beat. No Cover delta. It just lands.)*

**camp_c4_12 "Old Contrary"** *(after `ch4_the_long_slide`; if Nell won)*
**NELL:** I drove her. Old Contrary. A whole yard, back and forward.
**GOLDIE:** You're crying again.
**NELL:** I'm not crying, my *eyes* are going fast.
**GOLDIE:** How fast?
**NELL:** *(wiping them)* Eleven miles an hour. In a yard. Goldie, you can't do eleven in a *yard*.

**camp_c4_13 "One True Thing"** *(after `ch4_the_long_slide`; if Clementine won and told Nell one true thing; overheard)*
**NELL:** The lady on the other sled told me one true thing about Cash. Fair and square. She won.
**LETTIE:** What was it?
**NELL:** She said he can't do up his own boots without sitting down.
**LETTIE:** *(beat)* That's true.
**NELL:** I know. That's what bothers me. Why'd she know that?

**camp_c4_14 "Back Pay"** *(after `ch4_dead_latin`; Virgil at the ore-bin desk)*
**VIRGIL:** Your Latin professor wants eleven years' back pay.
**CASH:** He's confused.
**VIRGIL:** He's very *precise* for a confused man. Eleven years. *(beat)* Who pays a professor for eleven years, Cash? To teach one boy?
**CASH:** A very slow boy.
**VIRGIL:** *(writing)* A very rich slow boy.

**camp_c4_15 "Whiskers"** *(after `ch4_double_entry`)*
**GOLDIE:** Virgil wore whiskers. Pretend ones. As a secretary.
**VIRGIL:** The manager sat beside me nine years and didn't look at me once. Today he didn't look at me either. *(beat)* But today I was *glad*.
**GOLDIE:** That's healthy, Virgil.
**VIRGIL:** He bowed to Cash.
**GOLDIE:** *(cheerful)* People like Cash!
**VIRGIL:** He didn't bow like he *liked* him. He bowed like he was *expected* to.
*(At `[THREADBARE]` and below, add:)* **VIRGIL:** *(turning a small white card over in his fingers, then putting it away)* We're four dollars short.

**camp_c4_16 "Some of That's Yours"** *(after `ch4_dividend_day`; ITK Hen)*
**HEN:** One bar in eight short-weighed off the men. You told the Captain to send it back down the mountain.
**CASH:** It was theirs.
**HEN:** *(beat)* And the rest?
**CASH:** *(looking at the bags)* Some of that's mine. Twelve percent.
**HEN:** Then you robbed yourself.
**CASH:** First time I ever made money.
*(Plays only if Cash chose to return the short weight; otherwise Hen says "Some of that's yours" and walks off.)*

**camp_c4_17 "Step Six and a Half"** *(after `ch4_dividend_day`)*
**CAPTAIN:** Step Six and a Half, children. The dividend.
**NELL:** We had a Six and a Half. In the forest.
**CAPTAIN:** That was a *different* Six and a Half.
**NELL:** You can't have two Six and a Halfs.
**CAPTAIN:** You can if the first one was a Six and a Half *of a different Six*. Step Seven's the mine. Sleep.
**GANG:** *(flat)* Step Seven.
**NELL:** *(to Hob)* I'm writing them down. There's going to be a reckoning.

**camp_c4_18 "Winter Wonderland"** *(after `ch4_mabels_wedding`)*
**DEE:** Free buffet. Free cake. Real cream.
**RUFUS:** Free everything! I didn't even know the couple! Lovely couple!
**DEE:** Somebody paid for that wedding. Not the miner. Not the bride. Somebody with a cake budget.
**RUFUS:** A rich uncle!
**DEE:** *(looking at the empty seat where Cash was meant to be)* Somebody's.
*(If the cake topper was not destroyed, `[any tier]`:)*
**PIP:** The little sugar man on the cake looked like Cash!
**CASH:** It looked like the groom.
**PIP:** The groom's got a beard.
**CASH:** It was a beardless period in the groom's life.

**camp_c4_19 "Fishermen"** *(after `ch4_roped_in`)*
**LETTIE:** Those rope people called you "the gentleman".
**CASH:** It's what they call fishermen.
**LETTIE:** Do they.
**CASH:** Up here. Mountain word.
**LETTIE:** *(thumbing her hat band; fish score)* Four fish to three. I'm counting the fish. I'm not counting the *gentleman*. *(beat)* I'm not stupid, Cash. I'm just not counting it.
*(Lettie is never eligible for Hard Questions. This is as close as she gets. "Too close to see it" is a choice she makes, out loud, once.)*

**camp_c4_20 "Happiest Since the Bridge"** *(after `ch4_hard_currency`)*
**GOLDIE:** There's a dynamite store a kilometre down. A whole *room*. Shelves.
**HOB:** You're glowing, friend.
**GOLDIE:** I'm *in love*, Hob. I'm going to do something unforgivable in that mine.
**CAPTAIN:** Step Seven, Marigold.
**GOLDIE:** Step Seven! *(beat)* Can I have a Step Seven and a Half that's just me alone in the store?

**camp_c4_21 "Ask Me in the Spring"** *(night before `ch4_glory_hole`; Lettie and Cash by the tarn; plays straight)*
**LETTIE:** If we come out of the mine, I want to go somewhere warm.
**CASH:** Where?
**LETTIE:** Anywhere you've been. *(beat)* You've been everywhere. I can tell.
**CASH:** I've been in rooms. Not places.
**LETTIE:** *(nods slowly)* Then we'll go somewhere neither of us has been. Fair.

**camp_c4_22 "Hard Questions Coming"** *(`[THREAD]` only; the day before a Hard Questions encounter fires; the highest-suspicion member and one other, overheard)*
**PRATT:** *(variant: highest suspicion = Pratt)* I'm going to ask him. Tonight.
**GOLDIE:** Ask him what?
**PRATT:** Everything after M.
*(variant: highest suspicion = Hen; she is not ITK)* **HEN:** Tonight.
**HOB:** Tonight what?
**HEN:** *(checking her rifle, then putting it down, deliberately, unloaded)* Talk.
*(variant: highest suspicion = Goldie)* **GOLDIE:** I'm going to ask Cash where he learned "exothermic". And I'm going to stand very close so I can hear the answer.
*(variant: Pip)* **PIP:** If Cash is a duke, I'm going to need a castle. I'm going to ask him tonight. *(beat)* Hob, how do you ask a duke for a castle?

### Chores (Ch4)

**Chore c4_ice: Break the ice on the water barrel**
- **CALEB:** Hit it with the axe *back*, not the blade. Twelve years I've told folks. Nobody listens.
- **CASH:** *(using the axe back)* Like this?
- **CALEB:** *(stunned)* ...He listened. Somebody *listened*. *(He goes back into the assay shed and is heard weeping a little.)*

**Chore c4_stoves: Feed the stoves through the night**
- **CORNY:** *(curled against the second stove)* I'll do the four o'clock.
- **CASH:** You'll be asleep at four.
- **CORNY:** I'll be *vigilantly* asleep. Different thing. Very warm.
- *(ITK variant)* **CORNY:** *(very quietly)* Sir. The Alpine Division is on the ice fall. They brought a toboggan with a bed on it. I've told them you're a heavy sleeper. They've gone to fetch a heavier toboggan.

**Chore c4_lesson: Pratt's night lesson** *(only if Pratt is ITK)*
- **PRATT:** *(whispering, in the ore bin)* *Amo, amas, amat.*
- **CASH:** Good. *Amamus.*
- **PRATT:** *Amamus.* *(beat)* In front of the others I'm going to keep saying *amo, amas, a mat*.
- **CASH:** Why?
- **PRATT:** So nobody knows I've improved. I've decided my ignorance is your Cover. It's the noblest thing I've ever done and nobody can ever know.

**Chore c4_horse: Blanket the horses** *(Hob)*
- **HOB:** Biscuit's got a thin coat for the cold. Desert blood. She's from somewhere *dry*, friend.
  - **CASH:** "Turkmen line. She hates snow." (-5, too specific) **HOB:** "...Turkmen. You know her line?" **CASH:** "Seller told me." **HOB:** "Seller of what?"
  - **CASH:** "She's a fancy horse. Got her off a fancy man." (half-truth: +5 if Hob laughs, -5 if he thinks; Hob laughs: "Fancy men can't keep horses. That's the only true thing I know.")

### Campfire song 4: "Lamp Oil" (a stamp-mill song)
*Written by the twins after `ch4_the_grievance`, from Isaac Thrale's list. Played on the stove-lit mill floor
with the dead stamps as a drum (Hob hits one with a hammer on the beat). The miners of Pickaxe sing it in
the Benevolent Hall after `ch4_glory_hole` (world ambient).*

> **AMOS:** They dock you for the lamp oil, they dock you for the cage,
> **ABSALOM:** they dock you for the fan they shut on Sunday, and your age,
> **AMOS:** they weigh your ore on a crooked scale and they call that fair,
> **GANG:** and they dock you for the mountain and they dock you for the air.
>
> **ALL:** One in eight, boys, one in eight,
> one in eight goes up the gate,
> one in eight goes down to town
> in a maroon bucket on a wire, and it don't come down.
>
> **ABSALOM:** Now Nora reads the names out and she reads them every year,
> **AMOS:** and the company sends a letter saying "deeply regret, we hear",
> **ABSALOM:** and the letter's got a crest on it, a locomotive with wings,
> **GANG:** and a locomotive can't fly, boys, it's got no use for wings.
>
> **ALL (chorus)**
>
> **GOLDIE:** *(spoken over the last chorus, delighted)* And then we BLEW the BUCKET.

*Builder note: the crest verse plays only after `ch4_dividend_day`. During it, Cash's idle animation:
he looks at the revolver where the crest was filed off. At `[FRAYING]` or below, Hen looks at the revolver.*

### Cash's near-slips (Ch4: the old life is everywhere; the gang is close enough to hear breathing)

| Slip | Delta | Rescue | Reaction |
|---|---|---|---|
| Asks whether the stamp mill has "a boot room". | -2 | "A room. For boots. To keep 'em warm." | **CALEB:** "Boots go on feet, son." |
| Names the Glory Hole's original assayer from a faded plaque before reading it. | -5 | "I read fast." | **PRATT:** "You read it with your *eyes shut*?" |
| Talks Latin in his sleep: "*Non sum dignus*." | -5 | — (asleep) | **PRATT (not ITK):** *(writing in the dark)* "...*Dignus.*" **PRATT (ITK):** *(whispering)* "He conjugates in his sleep. I can't do it awake." *(beat)* "Yet." |
| Instinctively opens the mill door and holds it for Dee, Goldie and Hen, then Rufus, then Hob, then a goat. | -2 | "Wind." | **HOB:** "You held it for the goat, friend." |
| Says "Twelve percent" out loud when the Captain asks how much the miners are owed. | -10 (only if not ITK Hen in the room; -5 otherwise) | "Twelve percent of— the ore. Short. One in eight. Twelve and a half. Twelve. *Roughly*." | **VIRGIL:** "Twelve point five. You rounded down. You never round down." |
| Shivers, says "I'd give a thousand dollars for a hot bath", and means it at that price. | -2 | "A thousand *cents*." | **DEE:** "Ten dollars for a bath? You'd get robbed." |
| Folds a blanket into a hospital corner for Deacon's cot. | -2 | "Army." | **DEACON:** *(feverish)* "Which army, son?" **CASH:** "The tidy one." |

**Interruption lines:**
- **PRATT:** "—*Corneli, Corneli*— Cash. I'm conjugating."
- **HEN:** *(stops, holds out a cup)*
- **VIRGIL:** "—at twelve percent compounded— good evening."
- **CALEB:** "—and I said to the company— who's that? Oh. Him. Carry on." *(they don't)*

---
## Chapter 5: Dry Spell. Camp: Mild Peril

**Place:** the canyon hideout in the Scorch, reached by a slot canyon only one horse wide. Red walls, an
overhang that shades the camp from noon to four, a natural spring under a fern ledge (dry at the start of the
chapter, restored by `ch5_prior_appropriation`), a rock vault with an iron door (camp upgrade; Virgil's last
ledger entry), and a lookout notch 40 m up the wall. Old Wick claims he dug it. The Last Resort spa's dome is
visible from the lookout, like a boiled egg on a plate.
**Mood:** dry, tense, ending. Everyone talks about "after this". The Heat meter is introduced (systems).
Before `ch5_one_last_job` Cover is live. After it, Cover is retired and the camp falls silent (see camp_c5_24).

### Ambient conversations

**camp_c5_01 "Patience"** *(first day)*
**GOLDIE:** If Wick dug this canyon, why's it so *crooked*?
**WICK:** I dug it in the dark.
**GOLDIE:** Why in the dark?
**WICK:** Daytime it was a hundred and twelve degrees. *(beat)* Also I was wanted in the daytime.

**camp_c5_02 "Step Eleven"** *(after `ch5_mild_peril`)*
**CAPTAIN:** Step Eleven. The Harrowgate Savings & Trust. After this, children, we buy back the land.
**GANG:** *(not flat, for once)* Step Eleven.
**CAPTAIN:** *(startled)* ...That was very nearly enthusiastic.
**NELL:** Step Eleven's the same as Step Four.
**CAPTAIN:** Step Four was a *ballroom*. This is a *bank*. It's the same step in better shoes.

**camp_c5_03 "Banks Are Where the Money Sleeps"** *(after `ch5_mild_peril`; if Cash chose that line)*
**PRATT:** *(chiselling it into the canyon wall with a nail)* "Banks are where the money sleeps."
**CASH:** You don't have to carve it.
**PRATT:** Everything worth saying is worth carving, Cash. The Romans carved *everything*.
**CASH:** The Romans had slaves to do the carving.
**PRATT:** *(handing him the nail)* Then you do the S's.

**camp_c5_04 "A Dry Stew"** *(after `ch5_mild_peril`, before `ch5_prior_appropriation`)*
**DEE:** It's a dry stew.
**RUFUS:** What's a dry stew?
**DEE:** It's a stew with no water in it.
**RUFUS:** Isn't that just... meat?
**DEE:** It's a *dry stew*, Rufus, eat it and say thank you.

**camp_c5_05 "Aspirational"** *(after `ch5_prior_appropriation`)*
**LETTIE:** The town upstream's called Plenty. Motto: "Aspirational."
**NELL:** They've got no water and they're called Plenty?
**LETTIE:** They had water. The railroad sent it to a swimming pool nobody swims in.
**HEN:** Cash corrected the bailiff's Latin.
**LETTIE:** He was wrong.
**HEN:** *(beat)* He was wrong *grammatically*. That's not the way most of us are wrong.

**camp_c5_06 "The Spring"** *(after `ch5_prior_appropriation`; ITK Hen, if she collected her promise)*
**HEN:** *(at the restored spring, filling a canteen)* You said ask you in the spring.
**CASH:** I didn't mean an actual spring.
**HEN:** I'm a tracker. I take things literally. *(beat)* I'm glad it was this one. It's a good spring.

**camp_c5_07 "The Freed Pair"** *(after `ch5_fort_contrition`)*
*(if `cave_saved == 'hob_pip'`: Virgil and Goldie were captured)*
**GOLDIE:** The Marshal's deputy read us our charges every morning. Every morning he started again from one.
**VIRGIL:** I offered to keep the count for him. He said it was a conflict of interest.
**GOLDIE:** Virgil got very *friendly* with a visitor. Gentleman in a grey suit.
**VIRGIL:** *(too quickly)* A lawyer. Pro bono. That's Latin, Pratt.
**PRATT:** I know what *pro bono* is. I've never seen it happen.
*(if `cave_saved == 'virgil_goldie'`: Hob and Pip were captured)*
**PIP:** *(to everyone, not letting go of Cash's sleeve)* You came. You always come. Why do you always come?
**HOB:** Let him go, friend. He's not going anywhere.
**PIP:** *(still holding)* I'm just making sure.

**camp_c5_08 "Not This One"** *(after `ch5_hindsight`; plays straight)*
**DEACON:** The ghosts had a map with a note on it. Railroad boss's own hand. "Not this one. Leave the town."
**CASH:** I saw it.
**DEACON:** I know you did. You read it twice. *(beat)* You read it like a man reading a letter.
*(At `[THREADBARE]` and below, Deacon adds:)* **DEACON:** That reminds me of a man I knew. Read his father's writing like it was the first kind thing he'd ever seen it do. *(beat)* I'll get to the end some day.

**camp_c5_09 "The Trombone"** *(after `ch5_hindsight`)*
**AMOS:** I tracked the ghost's trombone by ear.
**ABSALOM:** He pointed the wrong way.
**AMOS:** I pointed at where the trombone *was going to be*. That's musicianship.
**ABSALOM:** It's *aiming*, Amos. You aimed a trombone into a well.

**camp_c5_10 "A Degree Too Warm"** *(after `ch5_taking_the_waters`)*
`[SNUG]` and above:
**PRATT:** He sent a bath back. Said it was a degree too warm.
**DEE:** A degree.
**PRATT:** The attendant checked. It *was* a degree too warm.
**DEE:** *(to the stew)* Some people are born with thermometers.

`[FRAYING]` and below:
**PRATT:** He sent a bath back for being a degree too warm. Then he told the masseur where his own *knots* were.
**DEE:** *(not looking up)* "For the principle of the thing."
**PRATT:** That's what he said! You weren't there!
**DEE:** *(beat)* No. I've just heard it before. Different man. Same principle.

**camp_c5_11 "The Brochure"** *(after `ch5_grand_reopening`)*
**PRATT:** Who wrote the brochure? It's *beautiful*. Copperplate. "Restorative Waters, Recently Restored."
**LETTIE:** Don't know.
**PRATT:** Somebody in this gang has a hand like a bishop's secretary.
**LETTIE:** Must be Cash.
**CASH:** *(who knows it isn't)* Must be.
*(The only slip in the game Cash takes for somebody else. No Cover delta. Flag `cash_covered_lettie`; read in `ch6_rain_check`.)*

**camp_c5_12 "The Bishop"** *(after `ch5_grand_reopening`; overheard)*
`[FRAYING]` and below:
**GOLDIE:** The delegate's widow said he had "the jaw that was sick on a bishop".
**NELL:** Which bishop?
**GOLDIE:** She said "the" bishop. Like there's only one. Like everyone knows.
**NELL:** Was he sick on a bishop?
**GOLDIE:** *(cheerfully)* He went the colour of a man who's been sick on a bishop.

**camp_c5_13 "Elbows"** *(after `ch5_nanny`; if a gang member saw her say "Cornelius, elbows")*
**PIP:** That old lady said *Cornelius, elbows*.
**CORNY:** *(at once)* My nanny. She follows me. She's very old. She doesn't know I'm grown.
**PIP:** She was looking at Cash.
**CORNY:** Her eyes aren't what they were. She thinks *everyone* is me. *(beat)* It's a burden.
*(Corny decoy +5 if ITK. If Corny is not ITK the line is still his, and it still helps, and nobody knows why he said it.)*

**camp_c5_14 "Elbows (Pip)"** *(after `ch5_nanny`; always)*
**PIP:** *(eating with his elbows tucked so tight he can't reach his mouth)* Is this right?
**DEE:** It's wrong in a new way.
**PIP:** The old lady said elbows. Cash *fixed* his. I saw. He went like *this*. *(He does it. It's perfect.)*
**DEE:** *(quietly)* Don't do that in town, Pip.

**camp_c5_15 "Chamomile"** *(after `ch5_parasol_season`; if Lettie drank the lemonade)*
**LETTIE:** I slept for two hours in the middle of a salt flat.
**HEN:** Chamomile.
**LETTIE:** I *know* it was chamomile, Hen. I'm asking why a bounty hunter carries chamomile.
**HEN:** *(beat)* To keep somebody calm while they wash him.
**LETTIE:** *(slowly)* Bounty hunters don't wash people.

**camp_c5_16 "Why Clean"** *(after `ch5_parasol_season`; Lettie and Cash in the shade; plays straight)*
**LETTIE:** Why would anybody want you *clean*, Cash?
**CASH:** Better price.
**LETTIE:** That's a lie. *(beat)* It's a funny lie. I'm going to let you have it because it's funny.
**CASH:** Thank you.
**LETTIE:** Don't thank me. I'm keeping count of those too.

**camp_c5_17 "The Flyer"** *(after `ch5_tableland_stage`)*
**NELL:** Red wheels. Six greys. Eleven hairpins in four minutes forty.
**HOB:** The greys are lovely, friend. Lead mare's called Constance. I'm calling her Hazel Dorothea.
**NELL:** I'm calling the coach *mine*.
**HOB:** You can't call a coach mine.
**NELL:** Watch me. *(She has painted MINE on the door.)*

**camp_c5_18 "Brother Mercy"** *(after `ch5_tableland_stage`)*
**RUFUS:** The preacher at the bottom of the hill said Cash apologised to every man he punched.
**GOLDIE:** He does do that.
**RUFUS:** The preacher said it was "the most refined brawl he'd ever witnessed".
**GOLDIE:** It was a *good* brawl. He said "pardon me" and then broke a man's nose with a hatbox.

**camp_c5_19 "Seconds"** *(after `ch5_high_noon_ish`)*
*(second: Lettie)*
**LETTIE:** I was his second. I don't know what a second does.
**CASH:** Stands there. Looks grim. Holds my coat.
**LETTIE:** I held your coat. *(beat)* I looked grim. *(beat)* Elroy Parch fainted.
*(second: Old Wick)*
**WICK:** Seconded a duel in 'fifty-one. Both men missed. Hit me.
**CASH:** Where?
**WICK:** The other ear.
*(second: Pip)*
**PIP:** I was a SECOND. I had a CARD. It said my NAME on it and NOTHING ELSE.
**DEE:** Who printed you a card?
**PIP:** *(beat)* Cash had some blank ones. He had a whole little case.
**DEE:** *(looking at Cash)* Did he.

**camp_c5_20 "Delroy Nodded"** *(after `ch5_high_noon_ish`; if Cash disarmed Delroy)*
**GOLDIE:** Delroy nodded at you after.
**CASH:** That's a nod.
**GOLDIE:** Elroy said that means "fair".
**CASH:** It means more than that.
**GOLDIE:** What?
**CASH:** Can't tell you. Delroy didn't say it out loud.

**camp_c5_21 "Viva Voce"** *(after `ch5_office_hours`)*
*(if Pratt was talked out: "defrocked professor" confirmed)*
**PRATT:** *(to the camp)* I have examined him. He is, beyond question, a defrocked professor.
**GOLDIE:** Of what?
**PRATT:** That's the one thing he wouldn't say. Which is exactly what a defrocked professor would do.
*(if Pratt became ITK)*
**PRATT:** *(to the camp)* I have examined him. He is a defrocked professor.
**PRATT:** *(privately, to Cash)* Tonight. The ablative. You promised.
**CASH:** I promised.
**PRATT:** *(almost tearful)* I thought you'd been to a *university*, Cash. I couldn't have borne it.

**camp_c5_22 "Assembled"** *(after `ch5_dynamite_run`)*
**GOLDIE:** Virgil went to telegraph his sister.
**DEE:** Virgil hasn't got a sister.
**GOLDIE:** That's what I said! I said "Virgil was assembled"!
**DEE:** *(looking at Virgil's empty crate)* Somebody assembled him. *(beat)* I'd like a word with them.

**camp_c5_23 "After This"** *(the last night before `ch5_one_last_job`; the whole camp, at the fire; tier variants are the Cash beat at the end)*
**CAPTAIN:** After this, children, we buy back Thorne's Crossing. And the Amblers' note. And the rope for Camp Nine.
**HOB:** And a stud farm.
**NELL:** And an engine.
**GOLDIE:** And a *quarry*.
**RUFUS:** And a *hat*. Just one hat, that fits.
**PIP:** And a castle!
**CAPTAIN:** What about you, Cash? After this?
`[AIRTIGHT]` / `[SNUG]`:
**CASH:** *(long look at the fire)* This. Just more of this.
`[FRAYING]` / `[THREADBARE]`:
**CASH:** *(long look at the fire)* I'd like it to stop costing so much.
**HEN:** *(quietly)* What does?
**CASH:** *(beat)* This.

**camp_c5_24 "Nobody Talks"** *(after `ch5_the_long_ride`, while Cash packs to leave; the only ambient line that plays in Mild Peril after the reveal; plays straight)*
*(The camp has no ambient chatter. Every station is silent. One exchange, from the dark by the horse line, overheard:)*
**HOB:** *(to Biscuit, brushing her)* You knew too, didn't you.
**BISCUIT:** *(leans into the brush)*
**HOB:** *(quietly)* That's all right. You were looking after him. *(beat)* That's what we were doing too. We just didn't know it.

### Chores (Ch5)

**Chore c5_water: Haul water** *(before the spring is restored: from a tank wagon; after: from the spring)*
- **DEE:** One bucket each. Horses first. Then the stew. Then you.
- **CASH:** Where am I in the order relative to the stew?
- **DEE:** Below it.
- *(after `ch5_prior_appropriation`)* **WICK:** *(beside the restored spring)* Told you there was a spring. I dug it. **HEN:** With what? **WICK:** Spite. *(It's not the same line as last time. Wick is pleased.)*

**Chore c5_shade: Rig the shade cloth** *(Heat system intro)*
- **NELL:** Tie it off on the wagon, the rock and Wick's chair.
- **CASH:** *(ties a perfect clove hitch, then a perfect bowline, then a sheepshank for no reason)*
- **NELL:** You were *sailing*.
  - **CASH:** "Ferry work." (+2) **NELL:** "...Ferries don't need sheepshanks." **CASH:** "Tall ferry."
  - **CASH:** "I was in a regatta." (half-truth; Nell laughs: +5. "A *regatta*. With little hats.")

**Chore c5_vault: Count the vault with Virgil** *(before `ch5_dynamite_run`)*
- **VIRGIL:** I'll count. You hold the lamp. Don't count with me. You count too fast.
- **CASH:** I wasn't counting.
- **VIRGIL:** Your lips were moving. In thousands. *(beat)* Nobody here counts in thousands, Cash. We don't *have* thousands.

**Chore c5_lookout: Sit the lookout notch**
- **AMOS:** *(on the notch with his fiddle)* I can see the spa from here. It looks like a boiled egg.
- **ABSALOM:** It looks like a *fancy* boiled egg.
- **CASH:** *(sitting)* It's got a dome by an architect who did the—
  - Habit Check: refined / rough | -2. Rough: "...It's got a roof. On top. Where roofs go."

### Campfire song 5: "Some Risk" (the Mild Peril waltz)
*The twins' first slow song of the game, played the night the spring comes back
(`ch5_prior_appropriation`), with water running under the fern ledge as the only percussion. Absalom wrote
it; Amos plays it too fast the first time and is told off by everyone, including Wick.*

> **ABSALOM:** Some risk in the morning, some risk in the night,
> some risk in the canyon where the walls hold the light,
> **AMOS:** some risk in the money, some risk in the bank,
> **GANG:** some risk in the spring, and the spring's what we drank.
>
> **ALL:** So dance with me, darlin', the floor's only sand,
> I'll lead if you're tired, and you'll lead if I can't stand,
> we're mildly in peril, and it's mostly all right,
> and the Captain says "after", but we're dancing tonight.
>
> **AMOS:** Some talk about after like after's a town,
> with a church and a schoolhouse and the railroad come down,
> **ABSALOM:** but after's a story that nobody's told,
> **GANG:** and tonight is a spring, and the water is cold.
>
> **ALL (chorus)**

*Builder note: this song is the Ch5 "dance" set piece at camp. The gang pairs off on the sand (Rufus with Mrs.
Doyle, who does not dance). If the player asks Lettie, she says "I don't dance" and dances. A Habit Check
fires on the first turn: refined / rough | -2; the refined action is a perfect waltz turn and Lettie,
mid-turn, says: "Huh." Nothing else. At `[THREADBARE]` and below, everyone stops to watch.*

### Cash's near-slips (Ch5: he has to know too much about banks)

| Slip | Delta | Rescue | Reaction |
|---|---|---|---|
| Describes the Savings & Trust vault door: "a Tumbrel and Sons, time lock, two dials". | -5 | "Saw an advertisement." | **GOLDIE:** "Where?" **CASH:** "In a bank." |
| Asks the spa manager to "put it on the account". | -10 if Pratt hears; -5 otherwise | "...Pratt's account." | **PRATT:** "I have an *account*?" *(delighted)* |
| Knows the Harrowgate Savings & Trust's opening hours "except the third Thursday". | -5 | "Everybody knows the third Thursday." | **NELL:** *(who has been timing banks for years)* "Nobody knows the third Thursday." |
| Winces when the Captain says "Harrowgate", and flinches again on "Savings". | -2 | (Habit Check; rough action: spits) | **HEN:** *(watching)* "One word at a time." |
| Says "my trust" instead of "my horse" while saddling Biscuit. | -5 | "My trusty. My trusty horse." | **HOB:** "She is trusty." *(beat)* "You said it funny, though." |
| Fans his hat in the shade like a lady's fan at a garden party. | -2 | "Flies." | **RUFUS:** "That's a good fan. My aunt fanned like that. She was a *duchess*." *(beat)* "She wasn't, she worked for one." |
| Refers to Last Resort as "the spa" and to the spa as "Bad Last Resort", in the German style, once. | -5 | "Bad. It's bad. The spa's bad." | **PRATT:** "*Bad*, as in *Baden*? As in the *springs*?" *(volume B; he knows this one)* |
| Corrects Virgil: "That's the *trust* department, not the savings." | -5 | "Seems likely." | **VIRGIL:** *(very still)* "It is the trust department. I worked there." |

**Interruption lines:**
- **GOLDIE:** "—and then *boom*, and then he says 'pardon'— hello!"
- **VIRGIL:** *(snaps the ledger shut)*
- **HEN:** "—same way he holds a cup— Cash."
- **WICK:** "—knew his father. Bad hat. Good— who's that? Oh. Him. Good teeth."

---
## Chapter 6: Low Water. Two camps: the exile (Crawdad Landing) and the gang (Stiltwater)

Cover is retired. **Trust** (0 to 100) is live from `ch6_crawdad_landing`. Habit Checks still fire; with no
gang witness they are flavour (delta 0); with a gang witness they move Trust, and the sign can flip (manners
used on the right people read as decency). See `missions/ch6/ch6_crawdad_landing.md`.

### 6A. The exile camp: Crawdad Landing

**Place:** Cash and Corny live where they can. Before `ch6_nobody_watching`: Sister Verity's church porch
at **Our Lady of Reasonable Expectations** (on stilts), a crawfish skiff from **Sump's Skiffs** ("They Mostly
Float"), a mud-bank cook fire, Biscuit and Corny's gelding **Gerald** on the levee. After the flood: the
church loft. Wren's white houseboat with red geraniums is moored at the far end of the Landing and is
always tidy. Dee's wrapped bowl of stew hangs from Cash's saddle horn, unopened, until `ch6_nobody_watching`.
**Running gag, turned (comedy rule 5):** Corny cannot sleep for the whole of Chapter 6 until `ch6_the_vote`.
The napper is awake. His idle animation is lying down with his eyes open.
**Speakers:** Cash and Corny, plus visitors (Pip, Deacon, Dee, Hob, Lettie) as missions bring them.

**camp_c6_01 "Forty Cents"** *(after `ch6_crawdad_landing`; the mud-bank fire)*
**CORNY:** You've been looking at those forty cents for an hour, sir.
**CASH:** Don't call me sir.
**CORNY:** You've been looking at those forty cents for an hour, Cash.
**CASH:** *(turning a dime over)* This one's got a nick in it. I know where it came from. I know the man who handed it to me. *(beat)* I've never known where money came from before.

**camp_c6_02 "Awake"** *(any night in 6A)*
**CASH:** You can sleep, you know. There's no watch to keep.
**CORNY:** *(lying on his back, eyes wide open)* I know.
**CASH:** Then sleep.
**CORNY:** I've tried, sir. It turns out I only ever slept because I was *meant* to be awake. *(beat)* Now nobody needs me awake. It's dreadful.

**camp_c6_03 "The Stew"** *(any time before `ch6_nobody_watching`; the bowl on the saddle horn)*
**CORNY:** You still haven't opened Dee's stew.
**CASH:** It's a different stew.
**CORNY:** It's been eight days. It'll be a *very* different stew.
**CASH:** *(beat)* I know. I'm not going to eat it. I'm going to keep it.

**camp_c6_04 "One Cent a Crossing"** *(after `ch6_crossing_fee`)*
**CORNY:** Two hundred and eleven crossings. Two dollars eleven. Less a goat.
**CASH:** Less a goat?
**CORNY:** Humphrey ate the fare box. I've entered him as a debtor. *(beat)* I don't know why I'm keeping a ledger. Habit. Somebody has to be four dollars short.

**camp_c6_05 "Son"** *(after `ch6_crossing_fee`; plays straight)*
**CORNY:** Deacon called you "son" when he got off the raft.
**CASH:** He calls everybody son.
**CORNY:** He calls everybody "son" with a question in it. *(beat)* That one didn't have a question.

**camp_c6_06 "Tea"** *(after `ch6_tea_with_wren`)*
**CORNY:** Did Mr. Wren pour from the left?
**CASH:** He did.
**CORNY:** Then he meant it. He only pours from the left for clients he respects. He poured from the right for a duke once and the duke didn't notice and Mr. Wren didn't speak for a day.
**CASH:** Corny. Are you still on the agency's books?
**CORNY:** *(beat)* "Deep Placement, status: Unresponsive." I'm very good at being unresponsive. It's the only part I've ever been good at.

**camp_c6_07 "The Loft"** *(after `ch6_nobody_watching`; the church loft; plays straight)*
**CORNY:** *(at the ladder, quietly)* Did you write back?
**CASH:** *(holding a pencil and one sheet)* "Mother. I'm well. I'm sorry. I'm in a church. It's not what you think."
**CORNY:** That's very good, sir.
**CASH:** It's four sentences.
**CORNY:** That's four more than your father managed in memoranda. *(beat)* I read the file.

**camp_c6_08 "Warm"** *(after `ch6_nobody_watching`; the morning after; the bowl is gone, a new one is on the back pew)*
**CASH:** She sat there all night. On the back pew. While I was in the boat.
**CORNY:** I saw her come in, sir. I was awake. *(beat)* I'm always awake now.
**CASH:** Why didn't she say anything?
**CORNY:** I think the stew *was* the saying.

**camp_c6_09 "A Whole Dollar"** *(after `ch6_a_rolling_boil`)*
**CASH:** A whole dollar. For one pot.
**CORNY:** That's two and a half times the crawfish.
**CASH:** It was *good* stew, Corny. I seasoned it in the right order.
**CORNY:** Don't tell Dee.
**CASH:** I'm going to tell Dee the second I see her.
**CORNY:** *(alarmed)* She'll kill you.
**CASH:** She'll *want* to. That's different. *(beat)* That's how I'll know I'm back.

**camp_c6_10 "I Bowed at Hen"** *(after `ch6_a_rolling_boil`; Pip visiting with Dee's onions)*
**PIP:** I've stopped doing manners. All of them. I bowed at Hen this morning by accident and I've been punished all day.
**CASH:** How'd she punish you?
**PIP:** She looked at me. *(beat)* For a *long* time.
**CASH:** Then why'd you do the butler voice for the Ironside men?
**PIP:** *(thinking)* Because they were the right people to do it on. *(beat)* Manners are fine, actually. You just have to point them.
*(Pip's Ch6 thesis, bible characters.md. Trust +2 on hearing it, once.)*

**camp_c6_11 "Doctor Pratt, LL.D."** *(after `ch6_the_genuine_article`; Pratt visiting the Landing at dawn)*
**PRATT:** "*Alea iacta*, Esther." I said it in front of the whole table.
**CASH:** I didn't correct you.
**PRATT:** You had four seconds. I watched your mouth. It *wanted* to.
**CASH:** It did.
**PRATT:** *(not looking up)* Teach me the ablative. Properly. *(beat)* Not for the Latin. I'd like to know it before I'm sure I forgive you.

**camp_c6_12 "Vice-President of Relocations"** *(after `ch6_the_prosperity`)*
**CORNY:** You heard them.
**CASH:** "Vice-President of Relocations." He made the title that morning.
**CORNY:** Virgil always wanted a title.
**CASH:** *(quietly)* He had one. He was the *treasurer*. We just never said it like it was a title.

**camp_c6_13 "The Question"** *(after `ch6_sinking_feeling`; Hob visiting)*
**HOB:** I only ever had one question, friend.
**CASH:** Ask it.
**HOB:** The stables. At the Hall. Do they have a proper foaling box? With the straw up to the knee and a lamp you can turn down?
**CASH:** They have eleven.
**HOB:** *(long pause, then, softly)* Eleven.
**CASH:** You can see all of them.
**HOB:** *(to Biscuit)* Did you hear that? Eleven.

**camp_c6_14 "Forty-One to Forty"** *(after `ch6_rain_check`; Lettie and Cash under the church eave; Trust variant by her choice)*
*(if `lettie_river_told`:)*
**LETTIE:** *(drying her rifle)* The Cornelius.
**CASH:** The Cornelius.
**LETTIE:** A river. They named a *river* after you so you'd know what you owned. *(beat)* I'm going to say it a few more times so it's mine too. *(beat)* It's a stupid name for a river.
**CASH:** It's a very stupid name for a river.
**LETTIE:** It's a good name for you. *(beat)* Don't let it go to your head. Your head's got enough rivers in it.
*(if "I was scared you'd stop":)*
**LETTIE:** I didn't stop. I just left for two days.
**CASH:** That's stopping.
**LETTIE:** That's *pausing*, Cash. You'd know the difference if you'd ever done either.
*(if "I was having fun":)*
**LETTIE:** You were having fun.
**CASH:** I was.
**LETTIE:** *(beat)* So was I. That's what makes me so angry.

*(Matches `ch6_rain_check` option c: the river at the bottom of the Harrowgate Hall lawn was renamed for him
the day he was born.)*

**camp_c6_15 "Count Fourteen"** *(after `ch6_bligh`)*
**CORNY:** You walked into a Marshal's camp unarmed.
**CASH:** She noted it.
**CORNY:** I'm noting it too. *(writing)* "Subject walked into a Marshal's camp unarmed." *(beat)* I'm going to send this one. It's the first thing in two years I'd like the agency to know.

### 6B. The gang camp: Stiltwater

**Place:** a stilt village in the deep swamp, bought with what the gang had left: a dozen shacks on pilings
joined by rope bridges and plank walks, a horse barge for the animals, Dee's cookhouse on the biggest
platform, the Captain's map table nailed to a wall because the floor moves. Pratt's ledger entry: "*Domus
in palis.* Houses on legs."
**How Cash hears it before he is welcome back.** From `ch6_tea_with_wren` until `ch6_stiltwater`, Cash can
pole a skiff in under the pilings at night and tie up below the platforms (an optional activity, "Under the
Stilts"; sound carries down through the planks). He hears the gang talk about him. He can't be seen. If
he's spotted (Hen at `[TRUST LOW]` hears the pole), the scene ends with the line "Go home, Cash" and Trust
is unaffected. After `ch6_stiltwater` and `ch6_the_vote` he walks the plank walks openly and the
conversations below marked *(after vote)* play.

**camp_c6_16 "Under the Stilts: The Vote"** *(under the stilts; any night before `ch6_stiltwater`)*
`[TRUST LOW]`:
**NELL:** I don't miss him.
**GOLDIE:** You timed the creek yesterday and said "three fifty-one, Cash" out loud.
**NELL:** That's not missing. That's *habit*.
`[TRUST MID]`:
**NELL:** I don't miss him.
**GOLDIE:** You set a place for him at supper.
**NELL:** I set a place for the *idea* of him. To be cross at.
`[TRUST HIGH]`:
**NELL:** I miss him.
**GOLDIE:** I know.
**NELL:** I miss him and I'm *furious* and I'm going to drive something through a wall the second I see him, and I want him there when I do it.

**camp_c6_17 "Under the Stilts: The Number"** *(under the stilts; plays straight; the Captain and Deacon)*
**CAPTAIN:** He knew the number. Thorne's Crossing. Down to the dollar.
**DEACON:** He did.
**CAPTAIN:** A man who didn't care wouldn't know the number, Ezekiel.
**DEACON:** No.
**CAPTAIN:** *(beat)* I don't know if that's better.
`[TRUST HIGH]` adds:
**DEACON:** It's better, Augusta. It's worse and it's better. Most things worth anything are both.

**camp_c6_18 "Under the Stilts: Four Dollars"** *(under the stilts; after `ch6_the_prosperity`)*
**PRATT:** Twelve hundred and forty-eight dollars, Dee says. Four a week for six years.
**DEE:** I can do sums, Ignatius.
**PRATT:** He took *four dollars a week*. And then he took *us*.
**DEE:** *(stirring)* And the rich one gave his share away every week for five years and never once asked what it bought. *(beat)* One of them lied to us about money. I know which one I'd rather feed.
*(Trust +2 if Cash is under the stilts for this; once.)*

**camp_c6_19 "Under the Stilts: Rufus"** *(under the stilts; any night)*
**RUFUS:** I fell in the swamp today.
**HOB:** I know, friend.
**RUFUS:** Nobody pulled me out. I pulled me out. *(beat)* Cash always pulled me out. I never noticed till nobody did.

**camp_c6_20 "Under the Stilts: The Ballad"** *(under the stilts; the twins rewriting)*
**AMOS:** "His name it was Cornelius." It doesn't scan.
**ABSALOM:** Nothing scans any more.
**AMOS:** We had forty verses, Absalom. Forty verses about a man who doesn't exist.
**ABSALOM:** *(beat)* He exists. He just had a longer name than we thought. *(beat)* We'll need longer lines.

**camp_c6_21 "Stiltwater, After: The Same Stew"** *(after vote; Dee's cookhouse)*
`[TRUST LOW]` *(the gang followed him only on the vote's minimum)*:
**DEE:** *(handing him a bowl)* Eat.
**CASH:** I made a pot at the Landing. A dollar a pot. I did the seasoning in the right order.
**DEE:** *(beat)* Then you can cook tomorrow.
`[TRUST MID]` / `[TRUST HIGH]`:
**DEE:** *(handing him a bowl)* Eat.
**CASH:** I made a pot at the Landing. A dollar a pot. I seasoned it in the right order.
**DEE:** *(slowly putting the ladle down)* There's no *right order*. There's *my* order.
**CASH:** Yes, ma'am.
**DEE:** *(picking the ladle back up; trying not to smile)* You can stop pretending you like this stew.
**CASH:** I'm not pretending. *(beat)* I wasn't, mostly.

**camp_c6_22 "Stiltwater, After: Count to Eight"** *(after vote; Goldie)*
`[TRUST LOW]`:
**GOLDIE:** You could've bought a whole quarry. A whole *mountain*. And you let me blow things up a stick at a time.
**CASH:** You liked it a stick at a time.
**GOLDIE:** *(beat)* I did. That's the problem. Go away. Come back tomorrow.
`[TRUST MID]` / `[TRUST HIGH]`:
**GOLDIE:** You know what you could BUY? Do you know how much NITROGLYCERIN—
**CASH:** I know.
**GOLDIE:** *(counting to eight on her hands, very fast)* I'm making you a list. Don't look at it till I've finished. *(beat)* It's very long. It's mostly one thing.

**camp_c6_23 "Stiltwater, After: The Plan"** *(after vote; the map table nailed to the wall)*
**CAPTAIN:** Step Twelve.
**GANG:** *(flat)* Step Twelve.
**CAPTAIN:** We take the rich boy to his party. *(beat)* I still can't believe I'm saying Step Twelve.
`[TRUST HIGH]` adds:
**CAPTAIN:** *(to Cash, alone, after)* You'll ride beside me. Not because I've forgiven you. Because I want to see your face when you hear them call your name.

**camp_c6_24 "Stiltwater, After: Corny Sleeps"** *(after vote; Corny asleep on a plank walk, hat over his eyes, for the first time since the Landing)*
**HEN:** He's asleep.
**CASH:** First time in a month.
**HEN:** *(looking at Corny, then at Cash)* He only sleeps where he's meant to be awake. *(beat)* So he's on watch again. Good.

**camp_c6_25 "Stiltwater, After: Hen"** *(after vote; Hen ITK or not)*
*(ITK)*:
**HEN:** I knew your boots. Then your name. Now I know your face when it's not hiding. *(beat)* It's a worse face. More honest. Keep it.
*(not ITK, `[TRUST MID]` or higher)*:
**HEN:** You lied to me in the snow.
**CASH:** I did.
**HEN:** *(beat)* I'll ask you again in the spring. A real one.
*(not ITK, `[TRUST LOW]`)*:
**HEN:** *(says nothing; hands him a cup, as she did in the mill; walks off)*

**camp_c6_26 "Stiltwater, After: Wick"** *(after vote)*
**WICK:** I knew your father.
**CASH:** You've said.
**WICK:** *(holding Cash's arm, for once looking straight at him)* No, son. I *knew your father.* *(beat; then, forgetting)* Bad hat. Good teeth. Who are you again?

### Chores (Ch6)

**Chore c6_traps: Check the crawfish traps** *(exile, Landing)*
- **CORNY:** Bait, set, soak, haul. Like the man said.
- **CASH:** *(hauling a trap full)* Corny. Look. *Look.*
- **CORNY:** That's eleven cents of crawfish, sir.
- **CASH:** *(beaming)* *Eleven.*

**Chore c6_ferry: Haul the cable ferry** *(exile, after `ch6_crossing_fee`)*
- **CASH:** *(hauling)* Fare, please.
- **PASSENGER (Landing woman):** Five cents. Ten if you talk. That's the sign.
- **CASH:** I'm talking.
- **PASSENGER:** *(paying ten)* You're worth it, honey. Nobody ever says *please* on this raft.
*(Habit Check: refined / rough | 0 Trust; refined = "please", doubles the tip.)*

**Chore c6_planks: Mend the Stiltwater plank walks** *(after vote; Hob)*
- **HOB:** Nail goes in straight, friend. Not at an angle. You'll lose a hoof.
- **CASH:** *(hammers it in straight, first time)*
- **HOB:** Where'd you learn that?
- **CASH:** Here. Just now.
- **HOB:** *(beat; pleased)* That's the first answer to that question I ever believed.
*(Trust +1, once.)*

**Chore c6_ledger: Pratt and Dee's new ledger** *(after vote)*
- **PRATT:** *(writing)* *Incipit liber novus.* Item one: Cash. Returned.
- **DEE:** Value?
- **PRATT:** I'm putting "priceless".
- **DEE:** Put "four dollars short". He'll know what it means.

### Campfire song 6: "Low Water" (the Stiltwater song)
*The twins wrote it in the first week of exile and play it on the cookhouse platform. Cash first hears it from
under the stilts. After the vote it's played with him there and the last verse changes. Slow, swaying, like
a boat on a rope.*

> **ABSALOM:** The water's down at Stiltwater, the boats are on the mud,
> **AMOS:** and somebody's chair is empty by the fire,
> **ABSALOM:** and Dee still sets a bowl out, though she says it's for the dog,
> **GANG:** and the dog won't eat it either.
>
> **ALL:** Low water, low water,
> you can see what's on the bottom when the river's running dry,
> low water, low water,
> and there's one thing on the bottom we keep walking by.
>
> **AMOS:** We named him for a joke, boys, 'cause he never had a dime,
> **ABSALOM:** and the joke was on the ones who named him, every time,
> **AMOS:** and he never said a word, boys, though he'd plenty he could say,
> **GANG:** and we never asked a question. So that's half of it on us, anyway.
>
> **ALL (chorus)**
>
> **(after `ch6_the_vote`, replacing the first verse)**
> **ABSALOM:** The water's up at Stiltwater, the boats are off the mud,
> **AMOS:** and somebody's in the chair and he's eating like he should,
> **ABSALOM:** and Dee still sets a bowl out, and it isn't for the dog,
> **GANG:** and the dog is sitting on his foot.

*Builder note: Sergeant (who barked at agents but never at Cash) has refused to leave Stiltwater's dock all
chapter. On the post-vote verse, Sergeant's animation is to sit on Cash's foot. If Cash is under the stilts
for the pre-vote version, Sergeant whines at the planks above him and Hen says, flatly, "Rat." (She knows.)*

### Cash after the secret (Ch6: the slips are honest now)
No Cover to lose. These are systemic lines when an old tell fires; the gang's reaction depends on Trust.

| Old tell | Cash now says | `[TRUST LOW]` reaction | `[TRUST HIGH]` reaction |
|---|---|---|---|
| Holds the tin cup like porcelain. | "I'm holding it like porcelain. I know. I like it this way." | **LETTIE:** "...Course you do." | **LETTIE:** "It's a good cup. It deserves it." |
| Stands when Dee comes into the firelight. | "I'm standing because you came in. I was raised to." | **DEE:** "Sit down." | **DEE:** *(beat)* "...Thank you. Sit down." |
| Corrects Pratt's Latin. | "*Vici*, Pratt. You conquered. I'm telling you because you asked me to." | **PRATT:** "I asked you to *in private*." | **PRATT:** *(writing it down)* "*Vici.* Again." |
| Can't tell a nickel from a dime. | "I still can't. I'm learning. That's a dime. *(it isn't)*" | **VIRGIL'S EMPTY CRATE:** *(silence)* | **NELL:** "It's a nickel." **CASH:** "I'm learning *slowly*." |
| Knows the price of something broken. | "Four hundred. Sorry. I can't stop doing that." | **PRATT:** "Twenty-five. I saved twenty-five. It was 'auctioneer'." | **PRATT:** "I've started a new list. It's things you said that turned out to be true. It's longer." |
| Speaks French to Biscuit. | *(keeps speaking French, louder)* | **HOB:** "What's she saying back?" | **HOB:** "Teach me one. Just one. For the foal." |

---
## Chapter 7: Roll Call. Camp: the Imperial Opera House, Grand Terminus

**Place:** the shuttered Imperial Opera House in the Merchants' Quarter, lent by Madame Séverine Lisle's
Velvet Hand: the gang sleeps in the boxes (the Captain takes the royal box and refuses to enjoy it), Dee's
stew pot sits in the orchestra pit, Hob's horse stalls are in the old scenery dock among painted forests and a
cardboard moon, and the twins' campfire is a brazier on the bare stage under the dead chandelier. The safety
curtain is painted with a classical scene Pratt misidentifies nightly. For `ch7_the_eve` the gang eats on
Ophelia's Bottomfeeder flatboats at Tallow Basin.
**Mood:** the big city, the last week. Cash, for once, knows his way around, and is the one most scared.
Trust is live. Strangers recognising him is the Recognition meter (Chapter 7 canon), not a camp concern.

### Ambient conversations

**camp_c7_01 "The Royal Box"** *(first night)*
**CAPTAIN:** I'm not sleeping in the royal box.
**SÉVERINE:** It's the only box with a door that locks, *chérie*.
**CAPTAIN:** *(beat)* ...I'll sleep in it. I won't *like* it.
**SÉVERINE:** Nobody likes the royal box. That's why it has a door.

**camp_c7_02 "Act Three"** *(any night; Pratt and the safety curtain)*
**PRATT:** The curtain depicts the Judgement of— no. The Feast of— *(squints)* Bacchus. That's Bacchus. Volume B.
**CASH:** It's Apollo.
**PRATT:** *(beat)* Apollo is volume A. I *know* volume A.
**CASH:** Then you know it's Apollo.
**PRATT:** *(writing it down, in front of everyone, without shame)* Apollo. Thank you, Cash. *(This is new. He used to hide it.)*

**camp_c7_03 "The Slingshot"** *(after `ch7_the_big_city`)*
**PIP:** A lady in a velvet glove took my slingshot. Right out of my pocket. I didn't feel a thing.
**HEN:** I did. I watched her do it.
**PIP:** Why didn't you stop her?
**HEN:** I wanted to see how. *(beat)* Left hand. Two fingers. I'll get it back.
*(If Séverine returns it in `ch7_the_velvet_hand`:)*
**PIP:** She gave it back with a note. It says "*Bien joué*, little gentleman." What's that mean?
**CASH:** It means "well played".
**PIP:** *(scandalised)* I didn't play anything! I got *robbed*!

**camp_c7_04 "The Gunsmith"** *(after `ch7_the_big_city`; Lettie with her new sight)*
**LETTIE:** The city gunsmith fitted Ugly with a sight ground by a man who makes telescopes.
**CASH:** It suits her.
**LETTIE:** He asked who'd done the work on your revolver. I said you. He laughed. *(beat)* Then he looked at it again and stopped laughing and said a name.
**CASH:** *(beat)* What name?
**LETTIE:** An engraver's. Somebody who's dead. *(beat)* He said "Only one man in the city ever cut a crest that deep. Before somebody filed it off. With love."

**camp_c7_05 "Sixty-One Dollars"** *(after `ch7_odds_on`; Trust variant)*
**PRATT:** Sixty-one dollars on the heir to answer the roll. *(beat)* The war chest. All of it.
`[TRUST LOW]`:
**DEE:** You bet our stew money on *him*.
**PRATT:** I bet our stew money on the *odds*, Dolores. He's simply what the odds are about.
`[TRUST MID]` / `[TRUST HIGH]`:
**DEE:** You bet our stew money on *him*.
**PRATT:** I bet it on all of us getting him there. *(beat)* If he doesn't answer, I'd rather be broke than right.

**camp_c7_06 "Five Thousand"** *(after `ch7_odds_on`)*
**GOLDIE:** The man in the grey coat laid five thousand that Cash won't show.
**NELL:** That's not a bet. That's a *plan*.
**GOLDIE:** *(cheerfully)* Then we'll have to un-plan it. *(beat)* I'll need gelatine.

**camp_c7_07 "You Look Awful"** *(after `ch7_the_velvet_hand`)*
**RUFUS:** A fella at the Railway Club said Cash looked *awful*.
**CASH:** He meant it kindly.
**RUFUS:** He did! He was so pleased! He said "Harrowgate, you look *awful*" like it was the best news he'd had in years. *(beat)* Rich people are very strange about luck.

**camp_c7_08 "Only on Weekdays"** *(after `ch7_the_velvet_hand`; flag `told_schoolfriend_weekdays`)*
**NELL:** You told the club man you're only an outlaw on weekdays.
**CASH:** It got a laugh.
**NELL:** What are you on weekends?
**CASH:** *(beat)* Still deciding. *(beat)* Ask me Saturday.

**camp_c7_09 "The Empty Chair"** *(after `ch7_palace_of_progress`; plays straight)*
**CAPTAIN:** They've got the chair out already. On the floor. With your name on a card.
**CASH:** Mrs. Marchbanks spent four months on that chart.
**CAPTAIN:** It's a very ordinary chair. *(beat)* I thought it'd be bigger. A throne, or something. It's a chair. Somebody's going to sit in it and decide what happens to my husband's grave.
**CASH:** I know.
**CAPTAIN:** I know you know. That's the only reason I'm still in this building.

**camp_c7_10 "The Horse Who Must Be Asked"** *(after `ch7_palace_of_progress`)*
**HOB:** There's an indoor railway at the Exposition, friend. Pulled by a horse. You have to ask her nicely or she won't go.
**CASH:** What's her name?
**HOB:** The card says "Motive Unit One". *(beat)* I asked her real name. She told me.
**CASH:** What is it?
**HOB:** Marigold Esmeralda. *(beat)* Don't tell Goldie. She'll think it's about her.

**camp_c7_11 "The Inseam"** *(after `ch7_measured`)*
**AMOS:** The tailor said everything shows in the inseam.
**ABSALOM:** What does ours show?
**AMOS:** He measured us while we waited. For practice. He said mine shows "a man who sits on a log to play".
**ABSALOM:** And mine?
**AMOS:** "A man who sits on the *same* log, but further away."

**camp_c7_12 "Pre-Seated"** *(after `ch7_measured`; flag `seated_directors`)*
**PIP:** You *seated* the directors. In the fitting room.
**CASH:** They'd been standing for an hour.
**PIP:** Mrs. Tuttle cried.
**CASH:** She cries at seating.
**PIP:** *(taking notes on his slate)* "Seat the people who need seating." *(beat)* That's a good manner. That's one of the pointed ones.

**camp_c7_13 "She Rides Better"** *(after `ch7_mother`)*
**HOB:** Your mother rode through the park like the horse was a part of her.
**CASH:** She was a circus rider.
**HOB:** *(stopping brushing)* ...Your mother.
**CASH:** Twelve years. Bareback.
**HOB:** *(to Biscuit, very quietly)* That's where you get it, then. *(to Cash)* That's where *you* get it, friend. I always wondered where you got the seat.

**camp_c7_14 "I Don't Know Yet"** *(after `ch7_mother`; if Cash answered "I don't know yet"; plays straight)*
**LETTIE:** What did she ask you?
**CASH:** What I want.
**LETTIE:** What did you say?
**CASH:** I don't know yet.
**LETTIE:** *(beat)* That's the first honest answer you ever gave anybody about yourself. *(beat)* It's a terrible answer. I'm proud of you.

**camp_c7_15 "I'm You"** *(after `ch7_terminus_by_night`; Barty, in Cash's spare clothes, bandaged)*
**BARTY:** Sir. Nobody looked at me. *At all.* The whole Boulevard.
**CASH:** You nearly died, Barty.
**BARTY:** I know! *(glowing)* As *you*, sir! Perfectly! *(beat)* Rufus walked past me twice and said "Evening, Cash."
**RUFUS:** *(passing)* Evening, Cash.
**BARTY:** *(to Cash)* You see?

**camp_c7_16 "Status: Responsive"** *(after `ch7_never_nap`)*
**CORNY:** The Night Desk has changed my status, sir. "Agent C. Webb, Deep Placement, status: Responsive."
**CASH:** How does it feel?
**CORNY:** Exhausting. *(beat)* I'm going to have a little rest in a vigilant manner. In about three days.

**camp_c7_17 "Not Speaking"** *(after `ch7_never_nap`)*
**GOLDIE:** The old lady wouldn't speak to Cash. Not one word. Spoke to everybody else.
**NELL:** It's a rule. She can't address the client before delivery.
**GOLDIE:** She looked at him the whole time though.
**NELL:** Looking isn't addressing.
**GOLDIE:** *(beat)* She looked at him like I look at a really good fuse.

**camp_c7_18 "In Front of People"** *(after `ch7_stop_press`; Trust variant on who's listening)*
**PRATT:** Lettie read the headline aloud. In front of the newsroom. *Backwards*. From the lead type.
**DEE:** You can read backwards?
**LETTIE:** *(shrugging)* Type's backwards. Somebody had to.
`[TRUST HIGH]`:
**LETTIE:** *(to Cash, as he passes)* I read in front of people today.
**CASH:** I heard.
**LETTIE:** It was terrible. Everyone was looking. *(beat)* I'm going to do it again tomorrow.

**camp_c7_19 "Order or Lunch"** *(after `ch7_the_courthouse`)*
**WICK:** That judge. Stroud. I knew his father.
**PIP:** What was he like?
**WICK:** *(beat)* Exactly the same. But hungrier.

**camp_c7_20 "Thorne's Crossing Station"** *(after `ch7_longshore`; plays straight)*
**GOLDIE:** *(quietly, for Goldie)* The manifest said what the gelatine's for. Blowing up the little stations. Adequate. Halfway Tank. Humble Pie Junction.
**CAPTAIN:** And?
**GOLDIE:** And Thorne's Crossing, Captain.
**CAPTAIN:** *(long pause)* Then we'll use it on something else first.
**GOLDIE:** *(nodding, very seriously)* I've got just the wall.

**camp_c7_21 "Hooks"** *(after `ch7_longshore`)*
**HOB:** You arm-wrestled the dock boss.
**CASH:** I lost.
**HOB:** You lost *slowly*, friend. For four minutes. He said nobody'd ever lost to him that slowly.
**CASH:** Fencing. You learn to give ground by the inch.
**HOB:** *(beat)* I don't know what that means, and it sounds right.

**camp_c7_22 "Grace"** *(during `ch7_the_eve`, on the flatboats; someone has to say grace; plays straight with one undercut)*
**CAPTAIN:** Somebody say grace.
*(silence)*
**DEACON:** *(slowly)* That reminds me of a man I knew. Said grace for twenty years over beans. Never once believed it. *(beat)* Said it anyway, because the beans had come a long way and somebody'd carried them.
**DEE:** *(beat)* Amen.
**RUFUS:** *(at once)* I got bit by a fish today.

**camp_c7_23 "The Hat"** *(during `ch7_the_eve`; if Lettie gives Cash her hat; Trust `[TRUST HIGH]`)*
**AMOS:** Lettie gave him her hat.
**ABSALOM:** With the score on the band.
**AMOS:** Forty-something to forty-something.
**ABSALOM:** She's never let anybody *touch* that hat.
**AMOS:** *(beat)* It's going in.
**ABSALOM:** It's the *last* verse.
**AMOS:** I know. It's going in the last verse.

**camp_c7_24 "Asleep, Openly"** *(during `ch7_the_eve`; Corny asleep on the quay in a chair, hat over his eyes)*
**HEN:** He's asleep. On the quay. In front of the agency.
**CASH:** Twelve Plunketts in pairs. Not one asleep.
**HEN:** *(beat)* He's the only man in the city who's off duty tonight. Leave him.

**camp_c7_25 "Mint"** *(during `ch7_the_eve`; Pomfrey delivering the suit)*
**POMFREY:** The suit, sir. And a letter from Madam. And this. *(a portrait miniature of Cornelius III)*
**CASH:** Pomfrey. You've never once thrown anything *at* me in a doorway.
**POMFREY:** No, sir. *(beat)* I'm saving it for tomorrow. Your hat. *(He hands it to him. Then, after a moment, takes it back, walks three paces away, and throws it.)* Habit, sir. Mind the river.

### Chores (Ch7)

**Chore c7_stalls: Muck out the scenery dock** *(Hob)*
- **HOB:** The horses don't like the painted forest, friend. Turnip Augustine tried to eat a tree and got canvas.
- **CASH:** *(turning the flat round to the blank side)*
- **HOB:** That's better. *(beat)* You think of things like that. Things that don't matter to anybody but a horse.

**Chore c7_pit: Help Dee in the orchestra pit**
- **DEE:** There's a cello in here. I'm using it as a shelf.
- **CASH:** That's a— *(stops)*. That's a very good shelf.
- **DEE:** You were going to tell me what it's worth.
- **CASH:** I was.
- **DEE:** Go on, then. I like to know what I'm putting onions on.
- **CASH:** Two thousand.
- **DEE:** *(putting more onions on it)* Good.

**Chore c7_rehearse: Rehearse "Present"** *(the stage; Pip and the twins as the Convention)*
- **PIP:** *(in a borrowed judge's wig, in Stroud's voice)* "Cornelius Phineas Harrowgate the Fourth."
- **CASH:** *(on the stage, the dead chandelier above him)* ...
- **AMOS:** You have to *say* something.
- **CASH:** I know.
- **PIP:** *(again, gentler)* "Cornelius Phineas Harrowgate the Fourth."
- **CASH:** *(beat)* Ask me tomorrow.
*(No choice. No Trust change. It's there so the player can stand on a stage in an empty opera house and not answer.)*

**Chore c7_post: Post a letter** *(Grand Terminus General Post Office, any time after `ch7_mother`)*
- **POST CLERK:** Addressed to?
- **CASH:** "Mrs. Honoria Harrowgate. The Harrowgate townhouse. They'll know."
- **POST CLERK:** And the sender?
- **CASH:** *(beat)* "Cornelius. Care of Any Opera House."
*(Honor +1, once. Unlocks a reply in the townhouse letter-tray after the ending.)*

### Campfire song 7: "All Lines End Here" (on the stage of the Imperial Opera House)
*The night before `ch7_union_terminal`, after the flatboats, the twins play it on the stage around the
brazier. The house's acoustics are perfect; for the first time in the game they sound as good as they think
they do. They are deeply unsettled by this. The city motto is "All lines end here"; the chalked underneath
("So does your money") becomes the chorus.*

> **AMOS:** We came in on a flatboat with the river at our backs,
> **ABSALOM:** and a city full of chimneys and a city full of tracks,
> **AMOS:** and every line in the Territory runs down to this one place,
> **GANG:** and so do we, and so does he, and so does every face.
>
> **ALL:** All lines end here, all lines end here,
> and so does your money, so the chalk says, dear,
> and so does the running, and so does the lie,
> all lines end here. Then you choose where they go by.
>
> **ABSALOM:** Now Dee's pot's in the orchestra and Hob's in the trees,
> **AMOS:** and the Captain's in a royal box and hates it, if you please,
> **ABSALOM:** and tomorrow there's a roll call and a chair with a name,
> **GANG:** and whatever he answers, we'll be there all the same.
>
> **ALL (chorus)**
>
> **AMOS:** *(spoken, after the last note rings round the house)* ...That was good.
> **ABSALOM:** *(spoken, appalled)* It was *very* good.
> **AMOS:** I don't like it.
> **ABSALOM:** It's the *room*.

### Cash in the city (Ch7: the tells are now useful)
After the reveal his upbringing is an asset in Grand Terminus. These systemic lines replace near-slips.

| Situation | Cash | Gang reaction |
|---|---|---|
| Hails a cab with one finger. It stops at once. | "Like that. Don't wave. They think you want to *talk*." | **NELL:** *(trying it; three cabs stop)* "I love this city and I hate it." |
| Walks into the Railway Club without being stopped. | "Walk like you're late and they're the reason." | **PIP:** *(doing it; a doorman bows to him)* "IT WORKS." |
| Orders for the whole gang at a café in French. | "*Pour tout le monde.* I've ordered you the stew." | **DEE:** "They've got stew?" **CASH:** "They've got something they'll call stew if I tip." |
| Reads the Clarion's society page and knows everyone in it. | "Ogilvy's asleep in that photograph. He was asleep at my christening. He'll be asleep at the roll." | **GOLDIE:** "Can we wake him? With something?" |
| Gives a newsboy a whole dollar for one paper. | "Keep it." | **VIRGIL'S VOICE (gang memory, Pratt doing an impression):** "Less camp. Less ammunition. Less *that newsboy*." *(Everyone laughs. It's the first time anyone has joked about Virgil.)* |

---
## Epilogue: Second Thoughts. Camp: Turnback Hollow

**Place:** a creek bend under hickories in the hollow below Second Thoughts (*POP. 611 (PROVISIONAL)*), one
year after the roll call. The Hollow Jug Society's land begins at a still-shaped silence across the creek. The
camp is the most settled the gang has ever been: a real table (the Captain bought it; it is not a door), a
corral, Hob's foaling box (built to the Harrowgate pattern from memory), Pratt's shelf of encyclopaedias with a
gap where N to Z should be (filled after `ep_volumes_n_to_z`), Goldie's powder shed a respectful half-mile off.
**Mood:** autumn, after. The fun survived the truth. Lines are tagged with the ending convention from
`plot-additions/ep.md`: `[CHAIRMAN+]`, `[CHAIRMAN-]`, `[COUSIN]` (also the Horse ending), `[HORSE]` overlay,
`[PEOPLE]` (canon), `[WALKOUT+L]`, `[WALKOUT-L]`. Untagged lines play in every ending. Trust tags still apply.
In `[CHAIRMAN-]` most conversations below are replaced by silence when Cash approaches (the **Blankets**
mechanic: members with an `amends_<member>` choice play their line; the rest stop talking and look at the fire).

### Ambient conversations

**camp_ep_01 "A Real Table"** *(first visit)*
**CAPTAIN:** It's a table. Legs. A top. Nothing's been a door.
**PRATT:** *Mensa vera.*
**CAPTAIN:** *(running her hand over it)* Took a year. *(beat)* I keep wanting to take the hinges off.

**camp_ep_02 "Brakeman"** *(`[PEOPLE]`)*
**NELL:** He stopped two hundred metres short of Humble Pie Junction on Tuesday.
**CASH:** I was being careful.
**NELL:** You were being careful in the *wrong direction*.
**CASH:** Is two hundred metres a lot?
**NELL:** *(beat)* Yes. *(beat)* Do it again Thursday. The passengers loved the walk.

**camp_ep_03 "Horses Ride Free"** *(`[PEOPLE]`)*
**HOB:** Company Rule One. HORSES RIDE FREE. Painted on every car.
**CASH:** Your idea.
**HOB:** *(beat)* A horse rode in the parlour car Tuesday, friend. Mrs. Doyle Catherine. She sat by the window. *(beat)* She didn't look out. But she *could* have.

**camp_ep_04 "Friday"** *(`[CHAIRMAN+]`)*
**GOLDIE:** Friday's the Humble Pie express, Chairman. You coming?
**CASH:** I'll be in the caboose.
**GOLDIE:** You always say that. And you always lean out and shout "LEFT SIDE, THE LEFT SIDE".
**CASH:** The safe's on the left side.
**GOLDIE:** *(delighted)* It's cheating, Cash! You *own* it!
**CASH:** That's not cheating. That's *management*.

**camp_ep_05 "The Arrangement"** *(`[CHAIRMAN+]`)*
*(Pratt keeps the book now.)*
**PRATT:** This week's robbery of the Chairman's train: four hundred and twelve dollars.
**CAPTAIN:** *(very still)* Four hundred and twelve.
**PRATT:** He set the amount himself. On the manifest. *(beat)* In his own hand.
*(The coffee can's sum. Plays straight. The Captain doesn't say anything else.)*

**camp_ep_06 "The Chair"** *(`[COUSIN]`)*
**LETTIE:** Your cousin sent a telegram. "BRANCH LINES REOPENED STOP ELEVEN STOP DO NOT ROB THE NEW ONES FOR A MONTH STOP THEY ARE SHY STOP W."
**CASH:** She means it.
**LETTIE:** I know she means it. She signed it "W". Just "W". *(beat)* I like her. I hate how much I like her.

**camp_ep_07 "Chair Emerita"** *(`[HORSE]` overlay)*
**PIP:** Biscuit's on the Board.
**CASH:** Emerita.
**PIP:** She gets a vote?
**CASH:** She abstains. Every time. On principle.
**PIP:** What principle?
**CASH:** *(beat)* That Mr. Brassington hasn't been paid.

**camp_ep_08 "A Lovely Time"** *(`[WALKOUT-L]`)*
**WINNIE:** I ran away.
**DEE:** We noticed. You're in my kitchen.
**WINNIE:** I've read your accounts. You spend eighty percent of your budget on onions.
**DEE:** *(stirring)* And?
**WINNIE:** *(beat)* It's the soundest thing I've seen in a ledger in my life.

**camp_ep_09 "Arrested in the Epilogue Anyway"** *(`[WALKOUT+L]`, before `ep_due_process`)*
**GAGE:** *(visiting, eating stew)* Marshal's got her warrant. Uncle's got about a week.
**CASH:** She's very thorough.
**GAGE:** She's reading him his counts in her sleep. Count one through count forty. *(beat)* She wants you there for count one. She says it's yours. She said "not a crime. Noting it."

**camp_ep_10 "Twelve Years"** *(after `ep_due_process`, if Thaddeus is sentenced)*
**VIRGIL:** *(if `virgil_fate == 'spared'`, visiting under Bligh's eye, eating stew)* They gave him twelve years. One per article.
**DEE:** And you?
**VIRGIL:** I testified in sums. The jury reconsidered three times. *(beat)* They've asked me to keep the prison's accounts.
**DEE:** You'll be four dollars short.
**VIRGIL:** *(beat; very quietly)* I'm going to try not to be.
*(If `virgil_fate != 'spared'`, Gage reads Virgil's ledger in court and this line goes to Pratt:)*
**PRATT:** Virgil's ledger was the evidence. Every column clean. *(beat)* He kept beautiful books. I hate that it matters.

**camp_ep_11 "Bloodlines"** *(after `ep_bloodlines`; the foal in Hob's box)*
**HOB:** She's got her mother's coat and Sir Reginald's legs and your manners, friend.
**CASH:** What manners?
**HOB:** She stands up when Dee comes in. Every time. *(beat)* I don't know how. She's two weeks old.

**camp_ep_12 "Slippers"** *(after `ep_bloodlines`)*
**PIP:** Grisewood laid out your slippers at every post office in the Territory. Every Thursday. For seven years.
**CASH:** I know.
**PIP:** That's where Sergeant got them.
**SERGEANT:** *(arrives with a slipper)*
**PIP:** *(to Sergeant)* There aren't any more! He's *stopped*!
**SERGEANT:** *(lays the slipper at Cash's feet anyway)*
**CASH:** *(beat)* Grisewood's here, isn't he.
**GRISEWOOD:** *(from somewhere)* I took annual leave, sir.

**camp_ep_13 "A Big Bang"** *(after `ep_one_big_bang`; Goldie, for once, quiet)*
**GOLDIE:** I heard it. The tunnel. I *heard* it, Cash. In my chest. I've never heard one of my own before. I was always too close.
**CASH:** What did it sound like?
**GOLDIE:** *(long pause)* Like somebody saying my name in a big church.
*(Rufus, behind her, holding a four-leaf clover, says nothing. It's the first time he's ever said nothing.)*

**camp_ep_14 "Volume W"** *(after `ep_volumes_n_to_z`)*
**PRATT:** I've finished the encyclopaedia. Every volume. A to Z.
**GOLDIE:** What's N?
**PRATT:** *(beat; finally)* *Nitroglycerine.* *(beat)* You'd have liked it. It's four pages.
**GOLDIE:** *(enchanted)* *Four pages?*
**PRATT:** And there's an entry under W I'm not going to read out. *(He looks at Old Wick, asleep in his chair.)* It's very long.

**camp_ep_15 "The Eyebrow"** *(after `ep_sunday_dinner`)*
**PIP:** Nanny's eyebrow went up eleven times at dinner.
**CASH:** Twelve.
**PIP:** Eleven! I counted!
**CASH:** Once was at me, before dinner. When I said "Hello, Nanny". She doesn't count that one. She always does it.

**camp_ep_16 "They Swapped"** *(after `ep_sunday_dinner`)*
**AMOS:** She made us swap. Me on harmonica, him on fiddle.
**ABSALOM:** It was beautiful.
**AMOS:** It was the most beautiful thing we've ever played.
**ABSALOM:** We're never doing it again.
**AMOS:** Never.
*(They both play their own instruments, slightly worse than before, out of spite, for the rest of the epilogue.)*

**camp_ep_17 "Soup Nobody Ordered"** *(after `ep_sunday_dinner`)*
**DEE:** Your mother ordered that soup. In 1880. The one they sacked me for.
**CASH:** She told me.
**DEE:** She said she'd been waiting thirteen years to apologise and she isn't sorry.
**CASH:** That's Mother.
**DEE:** *(stirring, pleased)* I'm going to make it again. On purpose. For the Board, if they ever come out here.

**camp_ep_18 "The Sandbar"** *(after `ep_engagement_party`)*
**RUFUS:** The church rolled down a hill with us in it and landed on a sandbar the right way up.
**HOB:** Not a scratch, friend.
**RUFUS:** Not a scratch! *(beat)* I think my luck's turned, Hob.
**HOB:** Since when?
**RUFUS:** *(holding up the four-leaf clover)* Since I *noticed* it had.

**camp_ep_19 "Beside the Track"** *(after `ep_under_the_track`; plays completely straight; no joke)*
**DEACON:** She knew. All along. That I laid it straight over him.
**CASH:** She told me.
**DEACON:** She never once said.
**CASH:** She sat closer to the fire when you told the story. Every time.
**DEACON:** *(beat)* So she did.

**camp_ep_20 "Step Fourteen"** *(after `ep_second_thoughts`; if Orville joined)*
**ORVILLE:** I'm in the gang! I'm in the Grim Particulars!
**CAPTAIN:** Step Fourteen: we take on a horse relocator.
**GANG:** *(flat)* Step Fourteen.
**ORVILLE:** *(overjoyed)* Do I say it too?
**CAPTAIN:** Everybody says it. Nobody says it right.
**ORVILLE:** *(with total enthusiasm)* STEP FOURTEEN!
**CAPTAIN:** *(beat)* ...Well, that's ruined it.

**camp_ep_21 "Hen's Star"** *(after `ep_due_process`)*
**HEN:** Deputy's star. Bligh pinned it on me herself.
**CASH:** Do you have to arrest me now?
**HEN:** *(beat)* Rider. Here. Tall. Rich. *(beat)* Owes nobody. *(She leaves the star on and sits down next to him.)*

**camp_ep_22 "I Knew Your Father"** *(any; Wick)*
**WICK:** I knew your father.
**CASH:** I know you did.
**WICK:** *(surprised, delighted)* You know I did? *(beat)* Nobody's ever said that back. *(beat)* What was he like?
**CASH:** *(beat)* Tall. Couldn't sit in a carriage without taking his hat off.
**WICK:** That's him. *(settling back)* Bad hat. Good teeth.

**camp_ep_23 "The Blanket"** *(`[CHAIRMAN-]` only; plays when 5 or more `amends_` choices are made; Dee)*
**DEE:** *(handing him a bowl, not looking at him)* You don't get to sit at the fire.
**CASH:** I know.
**DEE:** You get to sit *near* the fire. *(beat)* There's a blanket. It's a different blanket.

### Chores (Epilogue)

**Chore ep_foal: Groundwork with the foal** *(Hob's foaling box; uses the horse doc's foal groundwork)*
- **HOB:** Lead her round once. Don't pull. Ask.
- **CASH:** *(in French, softly)* Allez, ma petite.
- **HOB:** What'd you say?
- **CASH:** "Go on, little one."
- **HOB:** *(slowly)* *Allez, ma petite.* *(The foal goes. For Hob.)* ...She *understood* me.

**Chore ep_jug: Load the jug wagon** *(Hollow Jug Society, after `ep_the_jug_line`)*
- **GRANNY SORROW:** Careful with that crate, sugar. It's older than you.
- **CASH:** What vintage?
- **GRANNY SORROW:** *(beat)* Tuesday.
- **CASH:** *(delighted)* I *said* Tuesday. Years ago. Nobody believed me.

**Chore ep_sign: Repaint the camp sign** *(the Captain)*
- **CAPTAIN:** "The Grim Particulars." Fresh paint.
- **CASH:** Underneath?
- **CAPTAIN:** *(handing him the brush)* You do it.
- **CASH:** *(paints, in a beautiful copperplate he doesn't bother hiding)* "*Est. 1888. Receipts given.*"
- **CAPTAIN:** *(beat)* It's very fancy.
- **CASH:** I know.
- **CAPTAIN:** Leave it.

### Campfire song 8: "Turnback Hollow" (the epilogue song)
*Played on the last night, after the accurate Ballad verse (`ep_second_thoughts`) and before Wren's
picnic. The whole gang sings, including the Captain, who sings for the first and only time in the game,
one line, off key. Every ending uses it; the bracketed fourth verse varies.*

> **AMOS:** We rode from the prairie to the apple trees,
> **ABSALOM:** from the timber to the snow on our knees,
> **AMOS:** from the canyon to the swamp to the city in the rain,
> **GANG:** and we came down here to the hollow again.
>
> **ALL:** Turn back, turn back, there's a fire in the hollow,
> and a stew in the pot that's the same as tomorrow,
> and a name on a stone that we finally bought,
> turn back, turn back, it was worth what it cost.
>
> **ABSALOM:** He had forty million and a nickel he couldn't name,
> **AMOS:** and he hid it from the people who'd have loved him all the same,
> **ABSALOM:** and we never asked a question and he never told a lie,
> **GANG:** *(stopping)* ...
> **AMOS:** *(spoken)* That's not true. **ABSALOM:** *(spoken)* He told *loads*.
> **GANG:** and he told a lot of lies, but they were mostly about pie.
>
> **(fourth verse, by ending)**
> `[PEOPLE]` **ALL:** Now the People's Line runs everywhere nobody wants to go, / and the brakeman's bad at braking, and the horses ride for free, you know.
> `[CHAIRMAN+]` **ALL:** Now he sits on the Board and he signs what he's told, / except on a Friday, when he rides with the gold.
> `[CHAIRMAN-]` **ALL (fewer voices):** Now he rides in a car with a bath and a bell, / and we hope that he's happy. We hope that he's well.
> `[COUSIN]` **ALL:** Now his cousin's in the chair and she reads every page, / and he's back on a horse and he's acting his age.
> `[WALKOUT+L]` / `[WALKOUT-L]` **ALL:** Now he never said "Present", he just let the gavel fall, / and he's having a lovely time and that's not nothing at all.
>
> **CAPTAIN:** *(alone, last line, off key)* Turn back, turn back.
> **GANG:** *(stunned silence)*
> **CAPTAIN:** *(beat)* Step Fifteen: nobody mentions that.

### Cash at peace (Epilogue: the last of the tells)

| Tell | Line | Reaction |
|---|---|---|
| Holds the tin cup like porcelain. | *(doesn't catch himself; doesn't need to)* | **PIP (fifteen):** *(holding his own cup the same way, on purpose, in front of everyone)* |
| Stands when a lady comes in. | *(stands)* | **The whole gang stands with him.** It's their joke now. Granny Sorrow is delighted every time. |
| Knows the vintage. | "Tuesday." | **GRANNY SORROW:** "He's right, the devil." |
| Can't tell a nickel from a dime. | "That's a nickel." *(it is)* | **NELL:** *(timing him)* "Six seconds. Personal best." |
| Hums the Harrowgate Quadrille. | *(hums it)* | **AMOS and ABSALOM:** *(play the middle eight, properly, without being asked)* |

---
# 3. Horse bonding: Cash and Biscuit

**Biscuit** (`horse_biscuit`; registered *Harrowgate's Imperial Consequence*): golden Akhal-Teke mare, brought
from the Harrowgate stables when he ran. Her coat shines like money; Cash muddies her to look cheap (a clean
Biscuit at camp is a tiny Cover slip). He speaks French to her when he thinks nobody is listening. She has
opinions and is a lady.

**How the levels read in story.** Biscuit has carried Cash for six years, so the bond meter (`design/horses.md`
§e.1) is not "does she know him" but "has she forgiven him lately". Low bond plays as Biscuit being
offended (the mud, the Plunkettings, being left at liveries, being called "Martha" in front of Hob); high
bond plays as the two of them being the only two creatures in the Territory who know everything. Lines play
when the matching command or care action fires (one random line from the current level; 20 s cooldown per
action). French lines carry an English subtitle in brackets. Lines marked `(gang near)` replace the French with
a gruff English line when a gang member is within 15 m before the reveal.

| Level | Name (horses.md) | Story read | Tricks unlocked (horses.md) |
|---|---|---|---|
| 0 | Strangers | She's furious with him. | basic riding |
| 1 | Nodding Terms | She's speaking to him, coldly. | Stand Fast |
| 2 | Trail Mates | Working partnership; she teases. | Crabwalk, Easy Now |
| 3 | Saddle Pals | Old friends. He confides. | Hard Plant, Whip-Around, back vault |
| 4 | Thick as Thieves | Partners in crime, literally. | Steady Deck, Take a Bow |
| 5 | Kindred | She is the one who has always known. | Second Wind, Come Get Me, Dead to the World, Stand Over |

### Level 0: Strangers *(she's furious with him)*
- **Call (whistle):** "Biscuit. *Biscuit.* I know. I know about the mud. Come here."
- **Call, refused:** "...She heard me. She's pretending she didn't. That's a lady's privilege."
- **Mount:** "May I? *(she sidesteps)* I'll take that as a no and do it anyway."
- **Walk on:** "On you go. In your own time. Which is apparently now never."
- **Gallop:** "Please. *S'il te plaît.* There are men with *guns*." [Please.]
- **Stop:** "Whoa. Whoa. Thank you. You didn't have to make it look so *grudging*."
- **Calm:** "I know. It's loud. It's not my fault. It's partly my fault."
- **Brush:** "Hold still. I'm getting the mud off. I put it there. I'm aware of the irony."
- **Feed:** "An apple. It's not from the Hall orchard. It's from a man in Adequate who charged me a dime. *(beat)* I think it was a dime."
- **Pat:** "There. *(she shakes her head)* ...Too soon. Understood."
- **Muddy her (Cover action):** "Sorry. Sorry. It's for both of us. *(she looks at him)* Mostly me."
- **After Plunketted, collecting her from the agency's stable:** "They groomed you. You smell of lavender. *(beat)* So do I. Let's never speak of it."

### Level 1: Nodding Terms *(speaking, coldly)*
- **Call:** "Biscuit! *(she comes, slowly)* Thank you. Lovely. No hurry. None at all."
- **Mount:** "Up I come. Don't sigh like that."
- **Walk on:** "Walk on, ma chère. *(gang near: "Walk on.")*"
- **Gallop:** "Go on, then. Show them what you cost."
- **Stand Fast (unlock bark, first time she waits at a hitch without drifting):** "You waited. You actually waited. *(beat)* Was that for me or the grass?"
- **Stop:** "Whoa. Good."
- **Calm:** "Shh. *Doucement.* It's only gunfire." [Gently.]
- **Brush:** "Your mane's knotted. Who's been doing your mane? *(beat)* Me. I've been doing your mane."
- **Feed:** "Oats. Paid for. With money I earned stealing. That's honest oats, Biscuit."
- **Pat:** "Good girl. *(she allows it)* Ah. Progress."
- **Out of recall range:** "Too far. She's got her own life."
- **When Hob says she's a fine horse (camp):** "Don't let it go to your head. *(to Hob)* She'll be unbearable now."

### Level 2: Trail Mates *(working partners; she teases)*
- **Call:** "Biscuit, come round! *(she comes at a trot, flicking her tail at Turnip on the way)* Don't show off."
- **Mount:** "Shall we?"
- **Gallop:** "*Allez!* Let them eat dust." [Go!] *(gang near: "Go on! Hyah!")*
- **Crabwalk (unlock bark):** "Left. Left. *(she sidesteps behind the wagon, perfectly)* ...You remembered the school figures. Six years, and you remembered."
- **Easy Now (unlock bark, mid-bolt):** "*Easy now.* Easy. I've got you. You've got me. Nobody else gets either of us."
- **Stop:** "Ho. Beautifully done."
- **Calm:** "It's all right. They're shooting at *me*. You're far too expensive to hit."
- **Brush:** "There's the gold coming through. Don't tell anyone. I'll muddy you before camp."
- **Feed:** "A carrot. Don't tell Turnip Augustine. He'd want to know where you got it and I'd have to say 'from the carrot fund'."
- **Pat:** "That's my girl."
- **Nudge (horses.md: she pushes him with her muzzle on idle, bond ≥ 2):** "What? *(nudge)* I'm *standing*. You want me to *do* something? *(nudge)* ...Fine. We'll go."
- **Praise after a chase:** "Did you see Mabel's face? You passed her quartet at a *gallop*."
- **In evening dress, riding:** "Don't look at me like that. I know I'm overdressed. So are you. You're *gold*."

### Level 3: Saddle Pals *(old friends; he confides)*
- **Call:** "Biscuit! There you are. *Viens, ma belle.*" [Come, my beauty.]
- **Mount (back vault, unlock bark):** "Hup— *(vaults on from behind)* ...We haven't done that since I was fifteen. Grisewood fainted."
- **Gallop:** "Fly, then. Like the lawn at home. The long side."
- **Hard Plant (unlock bark, sliding stop):** "*Ho!* *(dust)* ...Perfect. Fontcourt would have wept. He'd have wept and then corrected my heels."
- **Whip-Around (unlock bark):** "Round! *(she spins on her haunches)* There's my girl. That's a dressage pirouette, you show-off. Never let Hob see you do that."
- **Calm:** "I'm here. Nobody shoots my horse. *Personne.*" [Nobody.]
- **Brush:** "Do you remember the grooms at the Hall? Six of them, for you. I'm one man with half a brush. *(beat)* You seem to prefer me. I've never understood it."
- **Feed:** "Sugar. I bought it at the store. I asked for 'the good sugar'. The man said there's only the one sugar. I think he's lying."
- **Confide (idle at camp, night, no gang within 15 m):** "They don't know. Not one of them. Only you. *(beat)* And Corny. And possibly Dee. And Hen, I think. *(beat)* Fewer people than it was."
- **Confide (idle at camp, `[THREADBARE]` or lower):** "It's coming apart, ma chère. Every day a little more. *(beat)* If I have to run again, will you come?" *(Biscuit leans her head on his shoulder.)*
- **Muddy her:** "Sorry, love. One more time. *(she lowers her head for it)* ...You're helping. You've started *helping*."
- **After a fall:** "That was my fault. Entirely. You did nothing wrong. I'll lie here a moment and think about what I did."

### Level 4: Thick as Thieves *(partners in crime)*
- **Call:** "Biscuit." *(She's already there.)* "...How do you do that?"
- **Mount:** "Partner."
- **Gallop:** "*Allez, allez, allez!*"
- **Steady Deck (unlock bark; she no longer balks at his own gunfire):** "Hold her steady— *(she's already steady)* —oh. You're steadier than I am now."
- **Take a Bow (unlock bark, in a town):** "Go on. Show them. *(she bows; a townsman tosses a coin)* ...She's earned more money in one bow than I've earned in a week. *(beat)* That's not true. I've earned nothing this week."
- **Calm (heavy gunfire):** "Steady. Steady as the ballroom floor. You remember the ballroom. You came in it once. Mother never forgave either of us."
- **Brush:** "You're the only one I've never lied to. I've told you everything. In two languages."
- **Feed:** "Apple. I cut it into quarters. Yes, I'm aware that's ridiculous. You like the quarters."
- **Pat after a train robbery:** "That was our train. We robbed our own train. Well. *Their* train. Ours. It's complicated, *ma chère*. Like your name."
- **After the reveal (Ch6, first ride):** "They know. Everyone knows. You can stop keeping it for me. *(beat)* You were very good at it. Better than me."
- **After the reveal, not muddying her:** "No mud today. Let them see you. Let them see *both* of us." *(Glossy status persists all day; no Cover in Ch6+.)*

### Level 5: Kindred *(the one who always knew)*
- **Call (Come Get Me, up to 2 km):** "Biscuit? Whenever you can." *(From over the horizon, at a full gallop.)*
- **Mount:** "Shall we, *mon amie*?" [my friend]
- **Gallop:** "Everything you've got. All of it."
- **Second Wind (unlock bark, she refills at empty):** "You're tired. I know. *(she surges)* ...Where did *that* come from? *(beat)* Oh. That's breeding. *(beat)* Don't tell Hob I said breeding."
- **Stand Over (unlock bark; he's downed and she stands over him as cover):** "*(on the ground)* ...Biscuit. Biscuit, go. *(she doesn't move)* Go. *(she doesn't)* ...Stubborn. *Like your mother. Like mine.*"
- **Dead to the World (story gag; plays dead on command):** "Biscuit. *Mort.* *(she lies down with enormous dignity)* ...She's dead. Terrible loss. Gentlemen, you'll want to leave a respectful distance. *(she opens one eye)*" [Dead.]
- **Calm:** "I know. Me too. We'll go home soon. Wherever home is this week."
- **Brush:** "You came all the way out here with me and never once complained. *(beat)* Well. You complained with your *ears*."
- **Feed:** "Anything you like. I can afford it. I could always afford it. *(beat)* I just couldn't *say* so."
- **Camp warning (she wakes him; ties to Stand Over):** "What— oh. Thank you. How many? Never mind. I'll count."
- **Epilogue, `[PEOPLE]`:** "Your own car on the People's Line. *Horses Ride Free.* I had it painted the size of a barn door."
- **Epilogue, `[CHAIRMAN+]`:** "Your own stall at the Hall again. The good one. With the window. *(beat)* I'll still muddy you on Fridays. For old times."
- **Epilogue, `[COUSIN]` / `[WALKOUT]`:** "Just you and me and whatever's over that ridge, *ma chère*. Same as always."
- **Epilogue, `[HORSE]`:** "Madam Chair Emerita. *(he bows)* The Board awaits your abstention."
- **Epilogue, after `ep_bloodlines` (with the foal):** "This is your daughter. *(to the foal, softly)* Your mother is the bravest lady I ever knew. Including mine. Don't tell mine."

### Other people and Biscuit

| Situation | Lines |
|---|---|
| Hob tries a command | **HOB:** "Walk on, friend." *(Biscuit doesn't.)* **CASH:** "Ask her in— ask her nicely." **HOB:** "Walk on, *please*, friend." *(She goes.)* **HOB:** "...Huh. That's a horse with *upbringing*." |
| Hob, after the reveal | **HOB:** *(slowly, practising)* "*Allez.*" *(She goes at once.)* **HOB:** *(near tears)* "She understood me, friend." |
| Pip tries to ride her | **PIP:** "Giddyup!" *(nothing)* **PIP:** "Please giddyup?" *(nothing)* **PIP:** *(doing Cash's voice)* "*Ma chère.*" *(She goes. Pip falls off. Pip is thrilled.)* |
| Lettie | **LETTIE:** "She looks at me like she knows the score." **CASH:** "She does. She thinks you're winning." **LETTIE:** "Smart horse." |
| Nell | **NELL:** "Zero to full gallop in three seconds. Three! Cash, she's faster than Molasses." **CASH:** "Molasses is a train." **NELL:** "*Exactly.*" |
| Turnip Augustine (Hob's horse) | *(Turnip bites Rufus. Biscuit, beside him, looks away, as if she's never met Turnip.)* |
| Dee | **DEE:** *(holding out a carrot without looking)* "Here." *(Biscuit takes it gently.)* **DEE:** "She takes food like a lady at a tea party." *(beat)* "So does somebody else." |
| Agent Primrose Dove (Lasso Brigade) | **DOVE:** "Hello, Miss Consequence. I've brought a sugar lump and a note from my doctor." *(Biscuit bites her. Gently. As tradition.)* |
| Mr. Pomfrey, returning her from the agency's stable | **POMFREY:** "Your horse, sir. Groomed. She was a perfect lady. Apart from Agent Dove." |
| A horse thief | **THIEF:** "Hyah! Move!" *(Biscuit doesn't move.)* **CASH:** *(walking up)* "She'd have gone if you'd asked in French. Off." |
| Honoria, Ch7 park ride | **HONORIA:** "*Bonjour, ma belle.* You've kept him alive. I'll have that put in a stud book." *(Biscuit lowers her head to Honoria and to nobody else in the game.)* |

---
# 4. Combat barks

Rules in §1.2. Speaker lines here extend `barks.json` (which holds generic `gang`, `protagonist`, `agent`,
`lawman` and `outlaw` barks for combat start, reload, hit, enemy down and low health). These are **named**
barks: the systems layer prefers a named member's line over the generic `gang` line when that member is the
speaker. No line here repeats a `barks.json` line.

## 4.1 Cash (40)

**Spot**
1. "Rifle, [POS]. Brim down, he's waiting."
2. "Two on [POS]. One's reloading. Now's good."
3. "Grey coats [POS]. Ironside. They're not here to talk."
4. "Bowlers [POS]. Don't shoot them. Don't shoot the *bowlers*."
5. "Somebody high, [POS]. Light's behind him. Mind the glare."
6. "Rider coming round [POS]. Fast horse, bad seat."
7. "Muzzle flash [POS]. He's moving after every shot. Count three and he'll be at the next window."

**Flank**
8. "I'm going round [POS]. Keep them looking at you."
9. "They're working our right. [NAME], eyes right."
10. "Going over the top. Give me five seconds of noise."
11. "They've split. Two going [POS]. I'll meet them."
12. "Hold here. I'll come in behind the [POS]. When I fire, you fire."

**Reload**
13. "Loading. Five seconds."
14. "Dry. Somebody be loud for me."
15. "Cylinder's out. Don't let them notice."
16. "Changing guns. Rifle up."

**Cover**
17. "Into the [POS]. It'll stop a rifle. Probably."
18. "Down! He's got the angle!"
19. "That cover's wood. Find stone."
20. "Off the open ground. Now, please." *(pre: at `[FRAYING]` or below with a gang member in earshot, "please" is a tiny slip, -2. Post: no cost.)*

**Hurt**
21. "Hit. Not bad. Moderately bad."
22. "I'm bleeding into the good coat. Give me a moment."
23. "Low. Need cover and a minute."
24. "Got me in the arm. The *other* arm. Fine."

**FOCUS** *(muttered as he enters it; one line per activation; Fontcourt's voice answers in the gunplay layer)*
25. *(quiet)* "Posture."
26. *(quiet)* "Heels together. Elbow in."
27. *(quiet)* "Breathe out. Not in. Out."
28. *(quiet)* "On the tick."
29. *(quiet)* "Lunge. Recover. Again."
30. *(quiet, French)* "*En garde.*" *(scripted moments only: -2 Cover if a gang member hears it, bible 6.5; systemic FOCUS uses 25 to 29 and costs nothing)*

**Down**
31. "Rifle's down. [POS] is clear."
32. "That's the one on the roof. Roof's empty."
33. "Down. Stay there. It's a good place for you."
34. "That was their sergeant. They'll be slower now."

**Throw**
35. "Stick! [POS]! Mind your ears!"
36. "Their dynamite! Kick it or run!"

**Clear**
37. "Clear. Check your friends."
38. "That's all of them. Count heads."
39. *(pre)* "Clear. Nobody tell Dee I got shot."
40. *(post)* "Clear. Drinks are on me. Literally, this time."

## 4.2 The Captain (Augusta Thorne) (28)
*Voice: a preacher's cadence with an accountant's precision. Orders, never panics. Uses the spyglass even at
twenty metres.*

**Spot**
1. "Children! [POS]! Three rifles and an opinion!"
2. *(spyglass)* "Grey coats on [POS]. Count them. I make it six. Make it seven, there's always one behind."
3. "Their leader's [POS]. The one pointing. Take the one pointing."
4. "Horsemen coming over [POS]. They want our flank. They can't have it."
**Flank**
5. "Lettie, take the high ground. Cash, go round. The rest of you stand where I can see you."
6. "They're circling to [POS]. Hob, Goldie, meet them."
7. "Nobody chases. We take the ground and we hold it. Chasing is for dogs and posses."
8. "Pincer. Step One: you go left. Step Two: you go right. Step Three: we meet in the middle and they don't."
**Reload**
9. "Loading. Somebody preach for me."
10. "Empty, children. Keep their heads down."
11. "Changing to the rifle. Thirty seconds of righteousness, please."
**Cover**
12. "Get behind something that'll stop a bullet! A *wagon*, Rufus, not a *hat*!"
13. "Down, all of you! Down like you're praying!"
14. "Stone, not wood! We are not dying behind a *fence*!"
**Hurt**
15. "I'm hit. It's nothing. It's a receipt."
16. "They've got me. Keep going. That's an order and I'll still be giving them."
17. "I'm down a step. Somebody count it."
**FOCUS** *(reactions to Cash)*
18. "Let him have it, children. Give Cash the room."
19. *(pre)* "He's doing the still thing. Don't stand in front of the still thing."
20. *(post)* "Show them what a Harrowgate's good for, Cash."
**Down**
21. "That's one for Thorne's Crossing."
22. "Down. Their leader's down. Push!"
**Throw**
23. "Marigold! The barricade! Little stick!"
**Clear**
24. "Clear. Count heads. Count them twice."
25. "Step whatever this was. Done."
26. "Nobody loots until Virgil's counted. *(post-Ch5)* ...Until *Pratt's* counted."
27. "Receipt on the door. Then we ride."
28. *(Ch6+, Trust HIGH)* "Cash. Beside me."

## 4.3 Lettie Crane (28)
*Voice: dry, economical. Asks the question, answers it herself. Counts everything on her hat band.*

**Spot**
1. "Rifleman [POS]. Hat's too big. He'll lift it to aim."
2. "Two on [POS]. One's left-handed. Watch the left side of the post."
3. "Somebody in [POS]. Breathing hard. Ran there."
4. "Sniper, [POS]. Glint off his scope. He's sloppy."
5. "Rider [POS]. Shooting from the saddle. Can't hit anything. Still, duck."
**Flank**
6. "I'm going up [POS]. You keep them busy."
7. "They're flanking left. I see them. You don't have to."
8. "Cash, go round. I'll hold this. I always hold this."
**Reload**
9. "Loading. Don't do anything clever."
10. "Ugly's empty. Talk to them for a second."
11. "Changing magazines. That's a lie, it's a tube. Changing tubes."
**Cover**
12. "Down. He's got the line on us."
13. "Behind the [POS]. Behind it. Not *near* it."
14. "That post's too thin, Cash. You're thicker than that post."
**Hurt**
15. "I'm hit. Shoulder. Not the shooting one."
16. "Bleeding. Doesn't count. I'm still ahead."
17. "I need a minute. Don't make it a long one."
**FOCUS**
18. *(pre)* "There he goes. Gone all still. Show-off."
19. *(pre)* "Cash. Leave me some."
20. *(post)* "Fencing. Of course it's fencing. Go on, then."
21. "That's mine you're shooting. I'm counting it anyway."
**Down**
22. "Got him. Forty-six. *(the number reads from the live tally)*"
23. "Sniper's down. [POS] is clear."
24. "That one counts. Don't argue."
**Throw**
25. "Dynamite [POS]! I'll shoot it in the air— no, don't let me, *run*!"
**Clear**
26. "Clear. I got more than you."
27. "That's the lot. Write it down. I mean I'll write it down. In my head."
28. *(post, Ch7+)* "Clear. *(beat)* I'm writing it down. On paper. In front of you."

## 4.4 Ezekiel "Deacon" Moss (26)
*Voice: slow, warm. In a fight he's shorter than in a story. After `ch2_orchard_fire` he fights from cover with
a shotgun and does not move fast; his lines acknowledge it.*

**Spot**
1. "There's one [POS], son. Behind the barrel. I can see his elbow."
2. "Men on [POS]. Company men. You can tell by the boots."
3. "Fella coming up [POS]. Slow. He's scared. Scared men shoot wild."
4. "Ironside on [POS]. Those aren't nets."
**Flank**
5. "They're coming round on the [POS]. I can't get there. Somebody younger."
6. "Go on round, son. I'll stay put. Staying put's what I'm good for now."
7. "That reminds me of a man who flanked a posse once. *(gunfire)* ...I'll tell you later."
**Reload**
8. "Loading. These fingers laid track for twenty years. They'll load a shotgun."
9. "Empty. Give me a moment and a mercy."
10. "Shells. Somebody throw me shells."
**Cover**
11. "Stay down, Pip. Down. *Down*, son."
12. "Get behind the rail. A rail'll stop anything. I'd know."
13. "Keep low. I've been shot. It's overrated."
**Hurt**
14. "I'm hit. Same place as the orchard. At least it's familiar."
15. "I'm down, son. I'm all right. I'm down and all right."
16. "Old man needs a hand. Not yet. Soon."
**FOCUS**
17. *(pre)* "Let him work. He's got that look."
18. *(pre)* "That's a still you can't learn out here, son."
19. *(post)* "Go on, son. Use what they gave you."
**Down**
20. "Got him. Lord forgive me, I'll ask later."
21. "One down [POS]. He'll get up. Hope he does."
22. "There. That's for the men who don't get paid Friday."
**Throw**
23. "Dynamite, Marigold's side! Get clear of Marigold!"
**Clear**
24. "Quiet now. Count the young ones first."
25. "That's done. Help me up, somebody. Slowly."
26. "It's over. Don't nobody whoop. Somebody's mother's going to get a letter."

## 4.5 Ignatius "Scholar" Pratt (27)
*Voice: florid, confident, wrong. Battle Latin. Not a good shot; an excellent shouter.*

**Spot**
1. "*Hostes!* Enemies, [POS]! *Hostes ad portas!* Which is to say, near the door!"
2. "A man with a rifle, [POS]! *Fusilis!* That's Latin for rifle! It is now!"
3. "Two of them, [POS]. *Duo.* Possibly *tres*, one's very wide."
4. "Grey coats! Ironside! *Ferrum lateris!* Iron side! I translated it!"
**Flank**
5. "They're going round [POS]! A pincer! *Pincerus!*"
6. "I'll create a diversion! *(shouting)* I AM A DIVERSION! LOOK AT ME!"
7. "Cash, go round. I'll keep them talking. I am at my best keeping people talking."
**Reload**
8. "Reloading! *Carpe cartridges!*"
9. "Empty! Somebody fire in my general direction, but not *at* me!"
10. "I've dropped a bullet. *Mea culpa.* Two bullets. *Mea maxima culpa.*"
**Cover**
11. "Into cover! *Sub*— *sub* something! *Sub wagon!*"
12. "Down! *Infra!* I'm fairly confident about *infra*!"
13. "This crate is excellent cover. It says DYNAMITE on it. I'm moving."
**Hurt**
14. "I've been shot! *Vulnus!* I knew that one!"
15. "Hit! I'll live! *Probably!* That's not Latin, that's hope!"
16. "I need assistance! *Auxilium!* Volume A, very reliable!"
**FOCUS**
17. *(pre)* "He's gone still again. *Statua.* Like a statue. Of somebody *important*."
18. *(pre, `[FRAYING]` or below)* "Watch his feet. That's a *fencer's* stance, Hob. I've read about it. Volume F."
19. *(post, ITK or Trust MID+)* "Go on, Cash. *Festina lente.*" **CASH (if near):** "That's actually right." **PRATT:** "I've been practising."
**Down**
20. "One down! *Unus!* Please let it be *unus*!"
21. "I've hit something! *Something!* Excellent!"
22. "He's down [POS]. *Sic semper*— *sic*— he's down."
**Throw**
23. "Dynamite! *Dyna*— it's Greek, actually! RUN!"
**Clear**
24. "*Veni, vidi, vici.*" **CASH (pre, Habit Check: refined / rough | -2):** *(rough)* "...Sure." *(refined)* "That's right." **PRATT:** *(deeply suspicious)* "I *know* it's right."
25. "Victory! *Victoria!* Volume V, I assume!"
26. "All clear. I'd like it noted I was very loud."
27. *(post)* "*Vici*, Cash. Perfect tense. I looked it up."

## 4.6 Hob Gallagher (26)
*Voice: soft, slow, kind, even in a fight. Calls everyone "friend". Protects the horses first.*

**Spot**
1. "Fella [POS], friend. He's got a rifle and a sad face."
2. "Riders [POS]. Their horses are frightened. Don't shoot the horses."
3. "Somebody behind the [POS]. I can hear him breathing. He's big."
4. "Grey coats coming up [POS]. Ironside. They don't care about the horses."
**Flank**
5. "I'll go round [POS], friend. Slow and steady."
6. "They're coming round the horse line. Nobody touches the horse line."
7. "I'll hold this side. Turnip Augustine's here. He'll help. He'll bite somebody."
**Reload**
8. "Loading, friend. No hurry. There's a little hurry."
9. "I'm dry. Cover me, please."
10. "These big hands drop bullets. Give me a second."
**Cover**
11. "Get behind the wagon, friend. Behind Mrs. Doyle if you have to. She won't mind."
12. "Down. Keep your head down. You need it for hats."
13. "Not behind the horses. They're not cover. They're *friends*."
**Hurt**
14. "I'm hit, friend. Not bad. I'm big. There's a lot of me to spare."
15. "They got me. Somebody see to Turnip if I don't."
16. "I'm slow now. Somebody else be quick."
**FOCUS**
17. *(pre)* "He's gone still as a horse that's seen a snake. Easy, everybody."
18. *(pre)* "Look at his seat, standing up. That's a riding-school seat, friend."
19. *(post)* "Go on, Cash. You and Biscuit both."
**Down**
20. "He's down, friend. Somebody catch his horse."
21. "Got him. I'm sorry, friend. You picked the wrong side."
22. "That one's down [POS]. His horse is loose, I'll get her after."
**Throw**
23. "Dynamite! Get the horses clear first! Horses first, then us!"
**Clear**
24. "It's quiet, friend. Let's see to the animals."
25. "All done. I'll catch the loose ones. There's a nice grey."
26. "Clear. *(to a loose enemy horse)* You're with us now, friend. What's your middle name?"

## 4.7 Dolores "Dee" Ruiz (26)
*Voice: clipped, motherly, threatening. Shotgun. Feeds you while insulting you, even under fire.*

**Spot**
1. "Man [POS]. Ugly. Shoot him."
2. "Two by the [POS]. Hungry-looking. They're not getting fed."
3. "Grey coats [POS]. The ones who burned my orchard. I remember coats."
4. "One sneaking round the cook fire. Not *my* cook fire."
**Flank**
5. "They're going round the back. The back is where the *pot* is."
6. "Cash, go round. I'll stay here. I'm not leaving the stew."
7. "Pip, with me. No, *behind* me. Behind is a direction."
**Reload**
8. "Loading. Somebody shout at them."
9. "Out. Shells, shells, where are my shells. *In the flour.*"
10. "Two seconds. I can load this faster than you can eat."
**Cover**
11. "Down! Eat dirt! It's got more in it than you'd think!"
12. "Behind the stove! Iron stove! Best thing I ever bought!"
13. "Get down before I put you down."
**Hurt**
14. "I'm hit. Don't look at me like that. I'm *hit*, not *dead*."
15. "They got me. Somebody stir the pot."
16. "I'm bleeding on my apron. *That* they'll pay for."
**FOCUS**
17. *(pre)* "He's doing the thing with his elbow. Like a man at a table."
18. *(pre, `dee_knows`)* "*(very quietly)* Mind your elbows, *mijo*."
19. *(post)* "Go on. Shoot like you eat. Neat."
**Down**
20. "Down. Stay down. You'll get no stew."
21. "Got one [POS]. Next."
22. "That's for the soup they didn't order."
**Throw**
23. "Goldie's throwing! Cover the pot!"
**Clear**
24. "It's over. Everybody eat."
25. "Clear. Who's hurt? Sit. Eat. Then bleed."
26. "Done. *(beat)* It's a different stew tonight. It's got *victory* in it."

## 4.8 Pip Lockwood (26)
*Voice: fast, eager, scared, copying Cash. Slingshot (and from Ch5 a cap pistol nobody lets him load). The gang
shields him: his barks are mostly spotting, which he is very good at.*

**Spot**
1. "CASH! There's one [POS]! He's got a moustache! A BIG one!"
2. "Two of them behind the [POS]! I can see their boots! Their boots are *dirty*!"
3. "Up there! [POS]! The window! He's in the window!"
4. "There's a man in a bowler [POS]! Is he a good one or a bad one?"
5. "Grey coats! Lots! More than I can count! Eleven! Twelve!"
**Flank**
6. "They're going round! Round the [POS]! I saw! I saw first!"
7. "Can I go round? Cash goes round. I want to go round."
8. "There's one creeping up behind Hob! HOB! BEHIND YOU! *(beat)* Please!"
**Reload**
9. "I need more stones! Who's got stones?"
10. "My slingshot's broke! No it's not! It's fine!"
11. "Reloading! *(in Cash's voice, gravel)* Reloading."
**Cover**
12. "I'm down! I'm behind the wagon! I'm *being* cover!"
13. "Get down, Rufus! Even you!"
14. "I'm hiding like Cash said! *(beat)* Cash, am I hiding right?"
**Hurt**
15. "OW! I'm hit! It's a splinter! It's a BIG splinter!"
16. "I'm scared, Cash! I'm fine! I'm scared and fine!"
17. "I'm bleeding! Not much! Don't tell Dee!"
**FOCUS**
18. *(pre)* "He's doing it! He's doing the still thing! *(beat; Pip copies the stance)*"
19. *(pre)* "Heels together! Elbow is a gentleman! *(beat)* What's that mean?"
20. *(post)* "That's FENCING! I'm learning fencing! *Someone teach me fencing!*"
**Down**
21. "I got one! In the HAT! He's mad!"
22. "He's down! The moustache one's down! Cash, you got the moustache one!"
**Throw**
23. "Dynamite! Goldie's got a big one! The BIG one!"
**Clear**
24. "We won! Did we win? WE WON!"
25. "Can I loot? Cash, can I loot? *(beat)* After you."
26. *(post)* "Clear. *(bowing to a downed Ironside man, perfectly)* Good day, sir."

## 4.9 Virgil Stokes (26)
*Voice: nasal, exact, aggrieved. Talks in sums. Reluctant fighter, good at counting enemies. Plays with the
gang to `ch5_one_last_job`; enemy barks for `ch6_settling_accounts` are in 4.21.*

**Spot**
1. "Six on [POS]. Six. Not five. I counted twice."
2. "One behind the [POS]. That's seven. I'll adjust the total."
3. "Guards [POS]. Company men. Paid by the day. Less than me."
4. "Rifleman [POS]. His rifle's worth more than he is."
**Flank**
5. "They're going round. That's a *cost*, Cash. Flanking costs."
6. "I'm not going round. Somebody cheaper go round."
7. "Their left is weak. Two men. Low wages. Attack the low wages."
**Reload**
8. "Loading. Eleven cartridges left. Ten. *Nine.*"
9. "I'm out. That's *four dollars* of ammunition gone."
10. "Reloading. Somebody note the expense."
**Cover**
11. "Into cover. I'm not getting shot for a share this size."
12. "Behind the strongbox. It's the safest thing here. It's *meant* to be."
13. "Get down. Dead men don't get paid."
**Hurt**
14. "I'm hit. Deduct it from somebody."
15. "Bleeding. That's a doctor. That's at least a dollar."
16. "I'm wounded. I want it recorded that I was *here*."
**FOCUS**
17. "He's gone still. Like a man waiting for his change."
18. *(`[FRAYING]` or below)* "Look at him. He stands like the manager at the Trust. *Exactly* like."
19. *(`virgil_suspects`)* "*(quiet)* He's done this in a drawing room. I'd bet on it."
**Down**
20. "One down. Six remaining. Five. Revised."
21. "That one's out. His pay stops today."
22. "Down. I'll take his cartridges. Waste not."
**Throw**
23. "Dynamite! Goldie, that's *expensive*!"
**Clear**
24. "Clear. Nobody touch anything until I've counted."
25. "That's done. We're four dollars short. Don't ask me how. *(He knows how.)*"
26. "Clear. *(beat)* Cash. You never take your share of the loot after a fight. Why is that?"

## 4.10 Marigold "Goldie" Pike (27)
*Voice: cheerful, technical, LOUD (slightly deaf). Narrates explosions like recipes. Counts to eight on her
hands. Her Throw barks are the gang's main dynamite callouts.*

**Spot**
1. "GREY COATS! [POS]! I CAN SEE THEM! I CAN'T HEAR THEM BUT I CAN SEE THEM!"
2. "Four behind the [POS]! *(holding up four fingers, then remembering she has eight)* Four!"
3. "Somebody in the [POS]! It's wooden! I *love* it when it's wooden!"
4. "They've got a powder wagon [POS]! Oh, they shouldn't have brought that. Oh, I'm so happy."
**Flank**
5. "They're going round! I'll meet them with a little something!"
6. "Cash, go left! I'll make the right *disappear*!"
7. "WHAT? Flank? I THOUGHT YOU SAID *PLANK*. I've brought a plank."
**Reload**
8. "Loading! It's only a pistol! Pistols are so *quiet*!"
9. "Out of bullets! Not out of *other things*!"
10. "Cutting fuse! Eight seconds! Count with me! One, two, three, four, five— *(hands)* —I'll count the last three on yours."
**Cover**
11. "GET DOWN! NO! FURTHER DOWN! FURTHER THAN THAT!"
12. "Behind the rocks! Not *that* rock, I've *put something* under that rock!"
13. "Cover! Open your mouths! It's for your ears! Trust me!"
**Hurt**
14. "OW! I'M HIT! It's fine! I've had worse! I've had *fingers*!"
15. "I'm hurt! Somebody hold my matches! Not near me! Hold them *far*!"
16. "Bleeding! Don't let me light anything till I stop shaking!"
**FOCUS**
17. *(pre)* "He's gone slow! I love it when he goes slow! It's like a fuse going backwards!"
18. *(pre, ITK)* "*(not quietly, because she can't)* GO ON, MR. EXOTHERMIC!"
19. *(post)* "Fencing! Do it again! I want to time it!"
**Throw**
20. "Little stick for the lock! STAND BACK!"
21. "Big stick for the feelings! FURTHER BACK!"
22. "Throwing [POS]! Three! Two! *(she always forgets one)* NOW!"
23. "That's theirs! That's THEIR dynamite! *(beat)* Oh, it's *cheap* dynamite! Kick it, it'll fizzle! *(it doesn't)* NEVER MIND, RUN!"
**Down**
24. "Got 'em! All of 'em! Well, most of the *building*!"
**Clear**
25. "All clear! Was that a big bang? *(it was)* No. That wasn't a big bang. You'll know a big bang."
26. "Done! Somebody tell me what it sounded like!"
27. *(epilogue, after `ep_one_big_bang`)* "Clear. *(quiet, for Goldie)* I heard that one."

## 4.11 "Lucky" Rufus Bell (26)
*Voice: sunny, philosophical, unshakeable. Everything happens to him. Enemies, oddly, focus fire on him, which
the systems layer can use: Rufus draws aggro (+15% enemy target preference). Players learn to fight beside him.*

**Spot**
1. "Fella [POS] is shooting at me! Which is how I know he's there!"
2. "Two by the [POS]! They're both aiming at me! That's flattering!"
3. "Sniper [POS]! He's very good! I can tell because I'm bleeding!"
4. "Ironside coming over [POS]! They look cross! Cross men miss more!"
**Flank**
5. "I'll go round! Somebody follow me so they shoot *me* and not you!"
6. "They're flanking! I know because I walked into one!"
7. "Go round, Cash! They're all looking at me! They always do!"
**Reload**
8. "Loading! I dropped them! I'm picking them up! I'm being shot!"
9. "Out! My gun jammed! Of course it did!"
10. "Reloading! A bird just landed on me! Not now, bird!"
**Cover**
11. "I'm in cover! The cover's on fire! New cover!"
12. "Get down! I'm already down! I fell!"
13. "Behind the [POS]! It's solid! *(it collapses)* It *was* solid!"
**Hurt**
14. "I'm hit! Lucky it wasn't the head!"
15. "Got me again! That's three this week! Well, it's only Tuesday!"
16. "I'm hurt! Don't worry! It's my usual amount!"
17. "Down but fine! I've been down worse places! I've been down a *well*!"
**FOCUS**
18. *(pre)* "He's doing the slow thing! Everything goes quiet and I don't get hit for a bit! I love the slow thing!"
19. "Cash is aiming! Stand still, everybody! Not you, Cash!"
20. *(post)* "Is it lucky, Cash? The slow thing? *(beat)* It's lucky for *me*."
**Down**
21. "Got one! He fell on me! Still counts!"
22. "He's down! I tripped him! On purpose! Mostly!"
**Throw**
23. "Dynamite! It landed by me! OF COURSE IT DID! *(he kicks it away)* ...Lucky kick!"
**Clear**
24. "It's over! Look at that! Nobody died! Not even me!"
25. "Clear! I'll be fine. I'm always fine. It's my *thing*."
26. *(epilogue, after `ep_one_big_bang`, holding the clover)* "Clear. Didn't get hit once. *(beat)* I don't know what to do with myself."

## 4.12 Amos Hart (25)
*Voice: twin; fiddle; lookout. He and Absalom finish each other's callouts wrongly on purpose. Lines marked
**(pair)** are two-speaker barks; the system plays them when both twins are within 15 m.*

**Spot**
1. "Lookout! Three [POS]! Three exactly!"
2. "Rider on the ridge, [POS]! He's come round from the—" **ABSALOM:** "—other ridge." **(pair)**
3. "Grey coats! I count six! Absalom counts five!" **ABSALOM:** "One's a stump." **AMOS:** "The stump's *armed*." **(pair)**
4. "Up high, [POS]! He's on the roof!"
**Flank**
5. "Going left!" **ABSALOM:** "I'm going left!" **AMOS:** "Then I'm going *right*!" **(pair)**
6. "They're round the back! Up the [POS]!"
7. "Cash, go round! We'll make noise! We're good at noise!"
**Reload**
8. "Loading! Talk amongst yourselves!"
9. "Dry! Absalom, shoot something!" **ABSALOM:** "I am shooting something!" **AMOS:** "Shoot something *better*!" **(pair)**
10. "Loading! I tune faster than this!"
**Cover**
11. "Down! Down! Get the fiddle down!"
12. "Behind the [POS]! I'm saving the fiddle! The fiddle's in cover!"
13. "Take cover! Not *my* cover! Absalom's cover!"
**Hurt**
14. "I'm hit! Bowing arm! *Not* the bowing arm!"
15. "Got me! I'll play through it!"
16. "I'm hurt! Absalom, if I die, the fiddle's yours." **ABSALOM:** "I don't *want* it." **AMOS:** "That's why it's yours." **(pair)**
**FOCUS**
17. *(pre)* "He's gone quiet! Like a rest in the music!"
18. *(pre, `[FRAYING]` or below)* "That's three-four time he's shooting in. He's shooting a *waltz*."
19. *(post)* "Waltz 'em, Cash!"
**Down**
20. "Got him! That's a verse!"
21. "He's down! [POS] is clear!"
**Throw**
22. "Dynamite! Covering my ears! And the fiddle's!"
**Clear**
23. "Clear! Coda!"
24. "It's over!" **ABSALOM:** "Encore?" **AMOS:** "*No* encore." **(pair)**
25. "Clear. That's going in the Ballad. The part where we were brave."

## 4.13 Absalom Hart (25)
*Voice: twin; harmonica; lookout; the slightly sharper eye. Several of his lines are the second half of Amos's
pairs above (not counted twice).*

**Spot**
1. "Lookout! Two coming [POS]! Two and a dog!"
2. "Glint on the [POS]! Rifle or a bottle! Either way, someone's drinking on duty!"
3. "Rider [POS]! Shooting high! He always shoots high!"
4. "There's one under the [POS]. I can hear his spurs. He's nervous. Jingly."
5. "Bowlers! [POS]! The polite ones!"
**Flank**
6. "They're splitting! Half go [POS]!"
7. "Cash, go round! Amos, don't go round! Amos *always* goes round!"
8. "Holding here! Somebody's got to hold here! It's me!"
**Reload**
9. "Loading! Somebody blow something!"
10. "Out! Harmonica's loaded. Pistol isn't."
11. "Changing cylinders! Don't ask me to play anything!"
**Cover**
12. "Down! Behind the [POS]!"
13. "Cover! That's open ground! Open ground is for audiences!"
14. "Stay low! They've got the high notes!"
**Hurt**
15. "Hit! I'm hit! It's in the breathing bit!"
16. "They got me! I'm fine! Amos, stop playing the sad one!"
17. "Hurt! I need a minute! A *quiet* minute!"
**FOCUS**
18. *(pre)* "He's in the slow place again. Everybody hold your note."
19. *(pre, `[FRAYING]` or below)* "Listen. He's humming. It's the *middle eight*."
20. *(post)* "Go on, Cash. The Quadrille! Shoot the Quadrille!"
**Down**
21. "He's down! That's the jingly one!"
22. "Got one [POS]! *(harmonica sting)*"
**Throw**
23. "Dynamite! Amos, cover the fiddle! I don't care about the fiddle, cover *you*!"
**Clear**
24. "Clear! *(one triumphant harmonica chord)*"
25. "That's all of them. Amos, we're not writing a verse about that. *(beat)* We're writing a verse about that."

## 4.14 Nell Barlow (26)
*Voice: breathless, mechanical. Times everything. Talks about horses like vehicles and vehicles like horses.
Usually on the driver's box; her barks are the gang's best callouts for vehicles and pursuit.*

**Spot**
1. "Riders [POS]! Four! Bad seats! I can catch them!"
2. "Pursuit engine [POS]! Running hot! She'll prime on the grade!"
3. "Wagon coming round [POS]! Left rear wheel's loose! *(beat)* I love it."
4. "Handcar [POS]! Two pumping, one shooting! The shooter's not pumping, they're slowing!"
**Flank**
5. "They're coming up the inside! I'm going wide!"
6. "Cutting them off at the [POS]! Hold on to something!"
7. "Cash, jump to the coach on my mark! Three! Two! *Now*! *(beat)* That was one-point-eight seconds early. Fine."
**Reload**
8. "Loading! Somebody take the reins! Not Rufus!"
9. "Out! Driving one-handed!"
10. "Reloading! Forty seconds to the bridge!"
**Cover**
11. "Get down in the wagon bed! Under the sacks! I'm going *fast*!"
12. "Behind the boiler! Not the firebox! *The boiler*!"
13. "Duck! Low branch! *(beat)* That was a low branch, Rufus."
**Hurt**
14. "I'm hit! Still driving!"
15. "They got me! Somebody take the— no! I've got her! I've got her!"
16. "Bleeding! We lost nine seconds!"
**FOCUS**
17. *(pre)* "He's slowed down! Everything's slowed down! I don't like slow! *(beat)* It's beautiful though."
18. "Cash! Shoot the near horse's traces! Not the horse! The *traces*!"
19. *(post)* "Use the slow thing on the rails! Shoot the switch!"
**Down**
20. "Their driver's down! Runaway coach! *(beat; dreamy)* Runaway coach."
21. "Got the outrider! [POS] is clear!"
**Throw**
22. "Goldie's throwing behind us! Brace! Brace!"
**Clear**
23. "Clear! Three minutes fifty! Personal best!"
24. "We're out! Four minutes eleven! We were held up! By *bullets*!"
25. "All quiet! Somebody water the horses! And the engine!"
26. *(Ch7, after `ch7_through_the_wall`)* "Clear. *(beat)* I drove through a wall. Somebody write down what time it was."

## 4.15 Cornelius "Corny" Webb (26)
*Voice: flat, polite, mild, complete sentences. "Certainly." Before `ch3_corny_on_watch` he is a dull lookout;
after, In the Know, his callouts quietly protect Cash's Cover (agent sightings in particular). Post-reveal,
openly an agent; barks are accordingly more professional.*

**Spot**
1. "Certainly some men, [POS]. Four. Armed."
2. "A rifleman in the [POS]. He's been there some time. I noticed him while resting my eyes."
3. "Riders on the ridge. Not birds. I'd like to be clear it's not birds."
4. *(ITK, pre)* "Two gentlemen in grey bowlers [POS], Cash. *(beat)* Bounty hunters, I expect. Very polite ones."
5. *(ITK, pre)* "*(quietly)* That's Agent Kettle on the [POS], sir. He has a net. He's nearsighted. Go left."
6. *(post)* "Agency team [POS]. Tuttle formation. They'll come in from three sides with a cake."
**Flank**
7. "They're coming round the [POS]. I'd move, if I were awake."
8. "I'll go round, Captain. Quietly. I'm very good at quietly."
9. *(post)* "Standard Ironside L-shape. Their corner's [POS]. Take the corner."
**Reload**
10. "Reloading. Certainly."
11. "My rifle's empty. Excuse me a moment."
12. "Loading. Please continue without me."
**Cover**
13. "I'd suggest cover. I'd suggest it urgently."
14. "Behind the [POS], if you'd be so kind."
15. "Down, please. *(beat)* That wasn't a request."
**Hurt**
16. "I've been shot. It's quite painful. I'll mention it in my report."
17. "I'm hit. Please don't let me fall asleep. It'd be a terrible time to learn to nap properly."
18. "Wounded. I'm awake. Vigilantly."
**FOCUS**
19. *(pre, not ITK)* "Cash appears to have stopped moving. It seems to work."
20. *(ITK, pre)* "*(quietly)* Fontcourt's guard. Forty-one heirs, sir, and only two could do that."
21. *(post)* "Mr. Harrowgate is in FOCUS. Clear his line, please."
**Down**
22. "He's down. I'll make a note."
23. "One fewer, [POS]. Certainly."
**Throw**
24. "Dynamite. Miss Pike's. Everyone admire it from a distance."
**Clear**
25. "Nothing to report. Some birds. *(beat)* And these men."
26. *(Ch6, awake)* "Clear. *(beat)* I'll take first watch. I'll take all of them. I can't sleep anyway."

## 4.16 Old Wick (25)
*Voice: creaky, mostly deaf, entirely confident. Every bark starts mid-story. Fights from a chair when he can.
Shockingly good shot (his stories are true).*

**Spot**
1. "—and that's how I knew there'd be a fella [POS]. There's always a fella [POS]."
2. "Riders. Saw this exact thing at Two Forks in 'fifty-four. Same hats."
3. "Fella in the [POS]. I can't hear him. I can smell him. He's had onions."
4. "Grey coats. Railroad dogs. I knew their *grandfathers*. Same coats."
**Flank**
5. "—so we went round the left, me and three men named Jack. Go round the left."
6. "They'll come round the [POS]. They always do. I've been flanked by better."
7. "Leave the flank to me. I'll sit here. They'll think I'm furniture."
**Reload**
8. "Loading. I loaded this rifle for the boundary survey— no, that was the other one."
9. "Out. Hand me the box. The *box*. The BOX, girl."
10. "Reloading. Used to do this with powder and a ramrod and a prayer."
**Cover**
11. "Get down. I'm already down. I've been down since 'sixty-two."
12. "Cover. Behind the [POS]. Rock's older than me. Just."
13. "Keep your heads down, children. Mine's not worth hitting."
**Hurt**
14. "Hit. That's the other ear."
15. "They got me. Bad hat, that one. Good aim."
16. "I'm hurt. I'll die later. I've a list."
**FOCUS**
17. *(pre)* "That's a duelling stance. I seconded a man who stood like that. Won, too."
18. *(pre)* "I knew your fencing master. Frenchman. Bad hat. Good wrist."
19. *(post)* "Go on, son. Your father could stand like that. Couldn't shoot. Could *stand*."
**Down**
20. "Got him. *(beat)* Didn't even see him. Heard him. Didn't hear him. Got him."
21. "Down. That's forty years of practice, that is. Sixty."
**Throw**
22. "Dynamite! I was there when they invented it! Ran then too!"
**Clear**
23. "Quiet. Reminds me of Two Forks after. Just as quiet. Less snow."
24. "It's over. Who won? *(beat)* Us? Good. I was hoping."
25. "Clear. I knew their father."

## 4.17 Henrietta "Hen" Okafor (27)
*Voice: minimal, observational, devastating. Her Spot barks are the most informative in the game (number,
position, state, and one fact). The systems layer can give Hen's spot callouts priority in the bark queue.*

**Spot**
1. "Three. [POS]. One's limping. Left leg."
2. "Rider. [POS]. Tired horse. Owes money."
3. "Rifleman [POS]. Right-handed. He'll lean out the left side. Wait for the lean."
4. "Six grey coats. Coming up [POS] in file. The fourth is in charge. He's the only one not looking at the ground."
5. "Bowler hats. [POS]. Two. One has a cello."
6. "Somebody in the [POS]. Fresh tracks in. None out."
7. *(ITK, pre)* "Plunketts on the ridge. Three. Picnic hamper. Your horse's sugar in it. Go north."
**Flank**
8. "They'll come round the [POS]. There's a dry wash. I'd use it."
9. "Flanking. I'll go. Nobody follow. You're loud."
10. "Two going round our right. I've got them."
**Reload**
11. "Loading."
12. "Empty. Ten seconds."
13. "Reloading. Keep them busy. Not me."
**Cover**
14. "Down. He's got the line."
15. "That's cover from the front. Not from [POS]. Move."
16. "Down. Now."
**Hurt**
17. "Hit."
18. "Shoulder. I'll live. Don't fuss."
19. "Down. I'll be up. Give me a minute."
**FOCUS**
20. *(pre, not ITK)* "*(watching Cash)* Same feet as the boots."
21. *(ITK, pre)* "Go on. Nobody's looking but me."
22. *(post)* "Fencer. I knew."
**Down**
23. "Down. [POS] clear."
24. "Got the one in charge. They'll stop now."
**Throw**
25. "Stick. [POS]. Four seconds. Move."
**Clear**
26. "Clear. Two ran east. Let them."
27. "Done. *(beat)* Rider. Two miles. Coming. Not with them. Somebody's mother."

## 4.18 Sergeant (the camp dog) (behaviour + 10 barks)
*Sergeant does not talk. His barks are sound events with systems meaning, shown in the subtitle track as
described below. He barks at agents and never at Cash.*

| Event | Sound (subtitle) | Systems meaning |
|---|---|---|
| Plunkett agent within 60 m | *[Sergeant: two short, offended barks]* | agent proximity cue; bible canon |
| Ironside within 60 m | *[Sergeant: low growl, hackles]* | lethal enemy cue (from `ch2_hard_cider`) |
| Lawman within 60 m | *[Sergeant: one bark, then sits]* | posse cue (he respects the law, slightly) |
| Bounty hunter within 60 m | *[Sergeant: whine, circles Cash]* | hunter cue |
| Enemy flanking camp | *[Sergeant runs to the threatened side and barks at it]* | direction indicator |
| Cash downed | *[Sergeant lies across Cash's legs, growling]* | Sergeant is never killed; he is dazed and returns |
| Cash in FOCUS | *[Sergeant freezes, one paw up]* | flavour |
| Dynamite lit nearby | *[Sergeant bolts the opposite way]* | throw cue (players learn to follow the dog) |
| Fight over | *[Sergeant returns with something: a slipper]* | slipper gag (Cover hazard pre-reveal; -2 if a gang member asks "whose slipper") |
| Barty in any disguise | *[Sergeant: delighted, tail going, licks Barty]* | Barty is the one agent Sergeant likes |

## 4.19 The Plunkett National Detective Agency

**Rules (bible 5.4, `bounties-and-wanted.md` §6):** agents never shoot, never lie, never raise their voices
(they "project"), never hurt the heir, and never blow his Cover in front of the gang. Their callouts are about
nets, lassos, timing and catering. In Chapter 7 the Proving Hall kit adds Courtesy Rounds (wax slugs) and the
Persuader (under-barrel net launcher); agents call these out with the same politeness. Agents **do** use real
tactics; the player should feel hunted by a competent, gentle machine. Before the reveal, when a gang member
is within earshot, agents never say "Harrowgate" or "heir" (the systems layer swaps to the `(gang near)`
variant: "the gentleman").

### Lasso Brigade / Tuttle team agents, generic (30)
**Spot**
1. "Gentleman sighted, [POS]! Brown hat today! Noted!"
2. "Mr. Harrowgate behind the [POS]! *(gang near: "The gentleman behind the [POS]!")*"
3. "He's on the roof again! He does love a roof!"
4. "Horse sighted, [POS]! The gold one! Do *not* lasso the horse! We are not doing the horse again!"
5. "Associates, [POS]! Armed! Be courteous!"
**Flank**
6. "Positions! Agent Dove left, Agent Kettle right, I'll take the middle and the cake!"
7. "Round the [POS], please! Gently! We are a *crescent*, not a *mob*!"
8. "Cut off the livery! He always goes for the livery!"
9. "Second team to the back door! There's always a back door! He was raised with *several*!"
**Reload ("re-coiling")**
10. "Rope's tangled! Thirty seconds! Everyone look elegant!"
11. "Net's spent! Fresh net from the wagon, please, the *nice* one!"
12. "Re-folding! Do keep him talking!"
**Cover**
13. "Down, everyone! The associates are firing! Mind your bowlers!"
14. "Behind the [POS]! Keep the cravats dry!"
15. "Take cover, please! The quartet first!"
**Hurt**
16. "Oof! Padded! Carry on!"
17. "Winded! I'm fine! I'll note it as *enthusiasm*!"
18. "I've been lassoed by my own lasso! Someone untangle me! No hurry!"
**FOCUS reactions** *(after the agency has seen FOCUS once, from `ch1_cordially_invited`)*
19. "He's doing the posture! He's doing Fontcourt's posture! Everybody *duck* and *admire*!"
20. "Fencing guard! Close in before he— oh. Too late. Lovely form, sir."
21. "Mr. Harrowgate is composed! Stand clear of the composure!"
**Capture**
22. "Rope on! Rope on! *(gang near: "Rope on the gentleman!")*"
23. "Netted! Gently! Gently! He'll crease!"
24. "Got him! Oh. No. That's Agent Kettle again."
**Throw (chamomile smoke tin, Ch5 on)**
25. "Chamomile out! Breathe through your hankies, everyone! Not *him*, he's meant to breathe it!"
**Lost**
26. "He's away! Beautifully! Somebody write 'beautifully' in the log!"
27. "Pack the cake! We'll try at four!"
**Ch7 kit**
28. "Courtesy Round loaded! Aim for the waistcoat, never the face!"
29. "Persuader up! Net in the air! *Mind the chandelier*!"
**Post-reveal (Ch6 to 7, allied phases)**
30. "Agency team in position, Captain! Your flank is ours! We brought sandwiches!"

### Senior Agent Horace Wren (14)
*Never runs. Never raises his voice. In combat he's an observer and a strategist, standing in the open with
an umbrella, consulting his itinerary. Ironside never shoot at Wren either (they don't see him; nobody ever
sees him arrive).*
1. "Good afternoon, Mr. Harrowgate. You'll want to move to your left. There's an agent behind the rain barrel. I'm telling you because he's new and I'd like him to learn."
2. "Two forty-one. Pursuit commenced. *(writes)*"
3. "Agent Tuttle, the gentleman is proceeding toward the [POS]. He always proceeds toward the [POS]."
4. "Sir, you're bleeding. I've brought a handkerchief. *(it's monogrammed)*"
5. "Do give my regards to [POS]." *(said as Cash runs; it's where he's running to; it's correct)*
6. "Mr. Quiet. The exit, if you would."
7. "Sir. Ironside riflemen on the [POS]. I don't say it to help you. I say it because the Handbook says the client must not be harmed, and I find myself unable to ignore the Handbook."
8. "Two fifty-five. Mr. H. escaped. *(writes)* Two fifty-six. Tea."
9. *(FOCUS)* "Ah. Maître Fontcourt's guard. He taught it to eleven boys. You were the only one who listened."
10. *(Plunketted)* "Thank you, sir. That was very nearly a contest."
11. *(Ch6, allied)* "Sir. Twelve Ironside, three boats, the north channel. I'd take the south. The tea's on the south."
12. *(Ch6, allied)* "I'm not helping you, sir. I'm *declining to stop* you, with great energy."
13. *(Ch7, allied)* "Positions, everyone. The client is to arrive alive, on time and preferably in a hat."
14. *(Ch7, the eve)* "Cash." *(once only; reserved for `ch7_the_eve`; listed here so systems never plays it as a bark)*

### Agent Mabel Tuttle (14)
*Treats every capture as an event. Commands the Lasso Brigade. A lasso champion of three state fairs; her
lasso barks are the most dangerous in the game.*
1. "Places, everyone! Tonight's theme is [THEME]! *(Barn Dance Under the Stars / Rustic Woodland / Graduation Day / Winter Wonderland / Alpine Picnic / Parasol Season / Autumn Harvest)*"
2. "He's running! Wonderful! Running is so good for the colour before a fitting!"
3. "Lasso team, on my count! One! Two! *(she throws on two)* I always throw on two, Mr. Harrowgate, you know that!"
4. "Quartet! Something with a tempo! He runs better to a tempo!"
5. "Cut him off at the [POS]! Bring the cake round!"
6. "Gentlemen, the *gentleman*! Not the *horse*! WE ARE NOT DOING THE HORSE AGAIN!"
7. "Agent Dove, the left! Agent Kettle, *your* left!"
8. "Oh, he's gone up the [POS]! Bless him! Bring the ladder! The *decorated* ladder!"
9. *(FOCUS)* "Oh, *look* at him! Look at that line! Somebody sketch it for the programme!"
10. *(hit by a stray)* "Oof! I'm fine! It's a corset, dear, it's *structural*!"
11. *(lasso connects)* "Got you, darling! Hold still! You'll love the bath!"
12. *(lost him)* "Well! Pack up the punch! Leave the cake out for the agents. It's been a *day*."
13. *(Ch6, allied)* "Tonight's theme is Defence of a Stilt Village! I've done the bunting in *swamp colours*!"
14. *(Ch7, allied)* "Tonight's theme is Arriving! Everybody arrives! Nobody dies! *Lovely*!"

### Agent Bartholomew "Barty" Finch (14)
*Always in disguise; always recognised; always insists he is not himself. In combat he is surprisingly brave.
Disguise tokens: [DISGUISE] = washerwoman, cactus, pie, bear, nun, snowman, mirage, crate of crawfish, second
Cash, debutante, cake.*
1. "I am not Agent Finch. I am a local [DISGUISE]. Please surrender to the [DISGUISE]."
2. "Target sighted, [POS]! *(beat; remembering)* —says the [DISGUISE]."
3. "Don't look at me directly, sir, you'll ruin it! Look at the agent *behind* me! There's a net!"
4. "Flanking! As a [DISGUISE]! Nobody suspects a [DISGUISE] of flanking!"
5. "I've been hit! The [DISGUISE] took most of it! It's a very good [DISGUISE]!"
6. "Mr. Harrowgate, the agents are at the [POS]. I'm only telling you because a [DISGUISE] would."
7. *(as a bear, Ch3)* "Grr. *(beat)* Please come with me. Grr."
8. *(as a snowman, Ch4)* "I am a snowman. Please slow down. Into this net."
9. *(as a mirage, Ch5)* "I am a mirage. *(beat)* I'm a very hot mirage, sir, could I have some water?"
10. *(FOCUS)* "He's doing the fencing! Agents, I've seen this in a *manual*! Don't stand in the— *(down)* —manual was right."
11. *(Sergeant licks him)* "Not now, Sergeant! I'm *working*! *(beat)* Good boy."
12. *(as Cash, Ch7, drawing fire)* "I am Cash Calloway! I am RUGGED and TIRED! Shoot at ME, you grey-coated *rotters*!"
13. *(as Cash, Ch7, hit)* "They shot me! As *you*, sir! I've never been so proud!"
14. *(epilogue, recognised for the first time, in the cake)* "...You *knew* it was me? *(tearful)* You *knew which cake*?"

### Agent Lazarus Quiet (cards) (12)
*Never speaks (until his one epilogue word, not a bark). His barks are cards he holds up, shown as a
subtitle in small caps. He never runs and always arrives.*
1. *(card)* MR. QUIET HAS THE [POS].
2. *(card)* MR. QUIET IS BEHIND YOU. *(he is)*
3. *(card)* MR. QUIET WOULD NOT GO THAT WAY.
4. *(card)* MR. QUIET IS ALSO AT THE OTHER DOOR. *(he isn't; the other door is Agent Kettle)*
5. *(card, net cannon loaded)* MR. QUIET HAS LOADED THE NET CANNON. MR. QUIET APOLOGISES IN ADVANCE.
6. *(card, net cannon fired)* MR. QUIET APOLOGISES IN ARREARS.
7. *(card, shot with a stray)* MR. QUIET HAS NOTED THAT.
8. *(card, FOCUS)* MR. QUIET ADMIRES THE STANCE.
9. *(card, Cash escapes)* MR. QUIET WILL BE THERE NEXT TIME. *(he will)*
10. *(card, Ch4 cave wall)* MR. QUIET REGRETS THE ROCKFALL. MR. QUIET DID NOT CAUSE THE ROCKFALL.
11. *(card, Ch6/7 allied)* MR. QUIET HAS THE NORTH STAIR. NOBODY ELSE MAY HAVE IT.
12. *(card, Ch7 Union Terminal)* MR. QUIET IS THE EXIT. PLEASE USE MR. QUIET.

## 4.20 Ironside Protective Services

**Rules:** grey coats, iron badges, live ammunition, no invitations. Short, hard, contemptuous of Plunkett.
They are the only pursuer that can kill Cash. Their callouts are military and competent; their only comedy is
contempt (for the agency, for the "rich boy") and the occasional crack in the professionalism. No line here
is played for a laugh at the cost of their threat.

### Ironside men, generic (30)
**Spot**
1. "Contact, [POS]. Three."
2. "Rich boy's [POS]. Tall one. Gun hand right."
3. "Grim Particulars on the [POS]. The sharpshooter's up high. Find her first."
4. "Plunketts on the [POS]. Ignore them. Shoot *through* them if you have to."
5. "The dynamite woman. [POS]. Drop her before she lights."
**Flank**
6. "Second section, round the [POS]. Close the box."
7. "Flankers left. Pin them, then walk them in."
8. "Cut the horses off. No horses, no getaway."
9. "Get men on the high ground. Superintendent wants it *quick*."
**Reload**
10. "Reloading. Cover."
11. "Changing. Keep their heads down."
12. "Out. Next man up."
**Cover**
13. "Into cover. Make them come to us."
14. "Behind the [POS]. That's iron. Use it."
15. "Down. Sharpshooter's working."
**Hurt**
16. "I'm hit. Keep firing."
17. "Man down. Leave him. Push."
18. "Hit bad. Pull me back. *Pull me back.*"
**FOCUS reactions** *(after `ch3_gilded_comet`, Ironside have been briefed on "the slow draw")*
19. "He's gone still! That's the stance! *Down*!"
20. "Ticking. Hear it? That's his watch. Get your head below the line!"
21. "Don't trade shots with him when he's like that. Wait it out. It runs out."
22. *(at Heat 4+)* "Swamp him while he's slow! Everybody fire at once!"
**Down**
23. "One down. [POS] clear."
24. "Got one of the gang."
**Throw**
25. "Charge going in! [POS]! Clear the line!"
26. "Their dynamite! Back! *Back!*"
**Clear / Lose**
27. "Area clear. Find the body." *(if Cash has escaped)* "...There's no body. Find the *tracks*."
28. "He's away. Wire the Superintendent. Alive not required, still."
**Contempt for Plunkett (ambient, mid-fight)**
29. "There's a *string quartet* in the line of fire, Sergeant." / "Shoot past it."
30. "Plunkett nets him, we lose him. Get there *first*."

### Superintendent Ezra Coldwell (14)
*Voice like a shovel in gravel. Leads from the front in the big set pieces (Ch2 fire, Ch4 Glory Hole, Ch5 bank,
Ch7 roll call). He addresses Cash directly across a battlefield.*
1. "Calloway. Harrowgate. Whatever they're calling you this week. Come out."
2. "Plunkett sends invitations. I've sent twenty men. RSVP."
3. "Left section, burn the [POS]. Burn him out."
4. "Rich boy's got friends. Kill the friends. He'll come to us."
5. "Close it off. Nobody walks. *Nobody.*"
6. "You stand like a dancing master, Calloway. Dance, then."
7. *(FOCUS)* "There's the fancy stance. Wait for the clock. Every watch runs down."
8. *(hit)* "That's a scratch. Your family paid for better shots than you."
9. *(reloading)* "Load. *Load.* I don't pay you to watch."
10. *(Glory Hole, sealing the mine)* "Seal it. If he's down there, he stays down there. That's a property matter."
11. *(Union Terminal)* "Bring the women out where he can see them. He'll come. His sort always come for the help."
12. *(Ch7 roll call, among the engines)* "One of us stops being a problem, rich boy. I don't stop."
13. *(disarmed / losing)* "You think this ends at a roll call. It ends when the money says it ends."
14. *(final, the turntable)* "Draw, then. Like a gentleman. See where it gets you."

### Lieutenant Gideon Hask and named Ironside sergeants (12)
*Hask commands in the Whisperpines (`ch3_the_walkout`, the Comet, the sawmill) and at Union Terminal; the
named sergeants (Gault, Ch4; Voss, Ch2) use the same set with their name in the subtitle.*
1. **HASK:** "Line on me. We clear the camp in two minutes. Strikers move or they don't."
2. **HASK:** "Calloway's in the [POS]. Superintendent's standing order: alive not required."
3. **HASK:** "Get the steam donkey cable off the road! Who left a *log* on my road?"
4. **HASK:** "Car by car. No mercy in the corridors. *Mind the steward*."
5. **HASK:** "Fog's ours. They can't see. Neither can we. Fire at the noise."
6. **HASK:** *(sawmill)* "Marshal's men are in the way. Go round them. Don't stop for them."
7. **GAULT:** "Shoot the seracs. Bring the ice down on the lot of them. Agents too."
8. **GAULT:** "Company owns this mountain. Company says no meetings. Break it up."
9. **VOSS:** "Barrels on every tenth tree. Twentieth's tomorrow. Light it early if they fight."
10. **VOSS:** *(running)* "Fall back! Fall back to the road! The *dog's* got the corporal!"
11. **HASK:** *(FOCUS, learned)* "He's doing the stance. Heads *down*. Count ten."
12. **HASK:** *(Union Terminal)* "Clock strikes, we move the hostages. Clock doesn't care who's late."

## 4.21 Virgil Stokes, enemy (Ch6, `ch6_settling_accounts`) (10)
*Cornered in the sunken paddle steamer with his ledger. He fights badly and talks in sums throughout.*
1. "You're early. I had you at half past five."
2. "Hen's on the [POS]. Ironside promised me four men. I count two. *Short.*"
3. "I'm reloading. I've got eleven cartridges. Ten. I'm not good at this. I was never paid to be good at this."
4. "Stay back, Cash. I'll put a column through you. I mean a *bullet*. I've been doing columns too long."
5. "Vice-President of Relocations. It's a real title. He made it that morning. I *checked*."
6. "Six years. Four dollars a week. Twelve hundred and forty-eight. *(gunfire)* I kept a separate book. It *balances*."
7. *(hit)* "I'm hit. Deduct it. *(beat)* There's no one left to deduct it from."
8. *(FOCUS)* "That's how you stood at the Trust. When the manager bowed. *Exactly* like that."
9. *(out of ammunition)* "I'm empty. *(beat)* I've always been four dollars short of something."
10. *(cornered, surrendering)* "Here. *(holds out four dollars)* It was me. It was always me."

## 4.22 Lawmen

**Rules:** honest, procedural, aggrieved. Bligh's task force reads counts aloud; town sheriffs enforce
ordinances. Lawmen want to *arrest* "Cash Calloway"; they know nothing about the heir until Chapter 6. Their
callouts are posse tactics. Lines tagged `(Saint)` / `(Black Hat)` play at those honor levels.

### Deputies and posse men, generic (28)
**Spot**
1. "There he is, [POS]! The one off the poster! *(beat)* Handsomer than the poster!"
2. "Outlaws on the [POS]! Four! Five with the old one!"
3. "Rider coming out of [POS]! Gold horse! That's him!"
4. "Rifle in the [POS]! That's the Crane woman! Keep your heads down, she don't miss!"
**Flank**
5. "Posse, round the [POS]! Cut 'em off from the horses!"
6. "Spread out! Like the Marshal says! *Wider*! Wider than that!"
7. "Two men on the back road! Don't let 'em get to the creek!"
8. "Box 'em in! Marshal wants 'em in a box!"
**Reload**
9. "Reloading! Hold the line!"
10. "Out! Territory buys us twenty rounds a month, I've used thirty!"
11. "Loading! Somebody count for me!"
**Cover**
12. "Down! Behind the [POS]!"
13. "Get to cover! That gang shoots straight!"
14. "Behind the wagon! The *posse* wagon! Not their wagon!"
**Hurt**
15. "I'm hit! Note it! Somebody note it!"
16. "Man down! Deputy down! It's me! I'm the deputy!"
17. "Wounded! Tell the Marshal I held! I held a bit!"
**FOCUS reactions**
18. "He's gone still! Same as at the sawmill! Get *down*!"
19. "Don't stand up when he does that! Nobody stand up!"
**Arrest**
20. "Got one! Hands behind! You're under arrest, count one!"
21. "Cuff him! Read him his counts!"
**Throw**
22. "Dynamite! That Pike woman! Scatter!"
**Retreat / Clear**
23. "Fall back! Regroup on the Marshal!"
24. "They're away! Mark the direction! Marshal'll want the direction!"
25. "Clear. Nobody dead. Marshal'll be pleased. She hates paperwork for the dead."
**Honor-variant**
26. *(Saint)* "That's Calloway! Shoot *near* him! He pulled the Marshal out from under a log!"
27. *(Saint)* "Careful, boys, that's the decent one. Arrest him *gently*."
28. *(Black Hat)* "That's Calloway. Shoot to stop. I've seen what he does to a coach."

### Federal Marshal Temperance Bligh (16)
*Reads counts aloud between volleys (her ledger of every crime). Honest, relentless, a lever rifle. The counts
are dynamic: `[COUNT]` is the next number in her running ledger for this encounter.*
1. "Cash Calloway! Count [COUNT]: discharging a firearm at a federal officer. You missed. Still a count."
2. "Count [COUNT]: robbery of the express. Count [COUNT]: insolence. Not a crime. Noting it."
3. "Gage! Left flank! Take the ledger! Don't lose my place!"
4. "Posse, round the [POS]. Walk them in. Nobody gets shot who doesn't have to."
5. "Count [COUNT]: shooting my hat. That's my *good* hat, Calloway."
6. "I don't care whose son you are. I care where you're standing. You're standing [POS]."
7. *(reloading)* "Loading. Count [COUNT]: making me reload."
8. *(FOCUS)* "There it is. The stance. Count [COUNT]: being too good at that. Not a crime. *Should* be."
9. *(hit)* "I'm hit. Count [COUNT]: assault on a Marshal. That one's a crime. *Noting it.*"
10. *(after `bligh_owes`)* "Count [COUNT]: saving my life at the sawmill. Not a crime. It's an *inconvenience*."
11. *(Saint)* "Calloway! You give your share away to widows and I've still got to hang you! Count [COUNT]: making this *hard*!"
12. *(Black Hat)* "Calloway. No counts today. I've run out of room in the book."
13. *(Ch6, after the Ledger)* "Count [COUNT]: being right about who was paying me. Not a crime. *I'm* noting it."
14. *(Ch7, allied)* "Deputies with me. Ironside on the [POS]. Count one against *them*: everything."
15. *(Ch7, allied)* "Calloway, get down. I'm not losing my prisoner to a man in a grey coat."
16. *(Ch7, roll call, if `ledger_delivered`)* "Thaddeus Harrowgate. Count one." *(the final count; scripted, listed so systems never plays it as a bark)*

### Sheriff Dalby "Dab" Fitch, Adequate (8)
1. "Ordinance nine: no discharging firearms in town limits! *(fires)* Except for me!"
2. "Calloway behind the [POS]! That's a hitching-rail violation on top of everything!"
3. "Deputy, close the boardwalk! Ordinance thirty-one! No livestock *and* no outlaws!"
4. "Reloading! I'm writing you up while I do it!"
5. "I'm hit! That's assault on an ordinance!"
6. *(FOCUS)* "He's gone still! Is that legal? I'll check! *(flipping his pocket book)* ...It's not *illegal*."
7. *(Cash in evening dress before evening)* "Fourteen! Ordinance FOURTEEN! *(beat)* Plus the robbery."
8. *(Cash escapes)* "Twenty-five-cent fine! In absentia! I'll *post* it!"

### Deputy Marshal Lyman Gage (8)
1. "Count four! Or five! Marshal, are we on five?"
2. "Calloway [POS]! I think! Somebody that tall, anyway!"
3. "I've got the ledger, Marshal! I've lost the page! I've *found* the page!"
4. "Flanking left! Which is my— this one! This left!"
5. "Reloading! And recounting!"
6. *(FOCUS)* "He's doing the thing! Do we count the thing?"
7. *(Fort Contrition, holding the keys)* "Stay back! I'll read you your charges! From one! *Again!*"
8. *(epilogue, Marshal)* "Count one. *(beat)* I've always wanted to say count one first."

## 4.23 Bounty hunters

**Rules:** freelancers after the Marshal's bounty (dead or alive; alive pays better). Grim, ambitious, and
deeply serious about the poster, especially the noble-cheekbones version. They appear by Wanted level
(`bounties-and-wanted.md` §5). They do not know about the heir.

### Bounty hunters, generic (26)
**Spot**
1. "There's the bounty, [POS]. Five hundred on the hoof."
2. "That's him. Cheekbones match the poster."
3. "Gold horse [POS]. Find the horse, find the man."
4. "He's in the [POS]. Him and his sharpshooter. The sharpshooter's not on the poster. Shoot her anyway."
**Flank**
5. "Go round the [POS]. Cut him off from that horse."
6. "Box him! Dead or alive pays, alive pays *more*!"
7. "Get between him and the gang. He comes back for them. Always."
**Reload**
8. "Reloading! Keep him pinned!"
9. "Out! Throw me a box! He's not worth dying for! He's worth *reloading* for!"
10. "Loading! Don't let him reach the dog!"
**Cover**
11. "Into cover! He shoots better than the poster says!"
12. "Down! The poster said 'armed'! It didn't say *this* armed!"
13. "Behind the rocks! He'll wait us out! He's got the patience of a— I don't know what! A *duke*!"
**Hurt**
14. "I'm hit! Raise the bounty!"
15. "Bleeding! Split my share, I'm out!"
16. "Wounded! Nobody said he had *friends*!"
**FOCUS reactions**
17. "He's gone still! That's the slow trick! Everyone in Last Resort knows about the slow trick!"
18. "He's ticking! Why is he *ticking*? GET DOWN!"
19. "The poster didn't say anything about fencing!"
**Down**
20. "Got one of his gang! That's a smaller bounty, still a bounty!"
21. "Down! [POS] clear!"
**Throw**
22. "Tossing a stick! Smoke him out!"
**Retreat / Clear**
23. "Pull back! He's not worth it! He's barely worth the *paper*!"
24. "Retreat! There's a lady with a lasso! She's not with us!"
25. *(Saint)* "We're bringing in the *nice* one? The one who returned the wages? *(beat)* ...I want a bigger cut."
26. *(Black Hat)* "That's the one who robbed the widow's coach. Take him dead. Nobody'll mind."

### Lady Clementine Ashbury (bounty hunter) (12)
*Every bit as posh as Cash and does not hide it. Swears in French. In Chapters 2 to 5 she is a rival who
sometimes fights beside him against third parties; in Ch6 and Ch7 she's an ally if `romance_clementine`.*
1. "Cornelius! Behind the [POS]! *(beat)* I'm telling you so I can shoot you *myself* later."
2. "Your left, darling. Two of them. One's wearing spats. *Spats*. Out here."
3. "*Merde.* Reloading. Don't you dare die while I'm reloading."
4. "Flanking right. Do keep up. You were always slow in the shrubbery."
5. "Down, Cornelius! *(beat)* Oh, for heaven's— *down* like a gentleman, not like a sack."
6. *(hit)* "I've been shot. In *this* coat. *Nom d'un chien*— excuse me. Shot."
7. *(FOCUS)* "Fontcourt's guard. You still drop your back heel, you know."
8. *(lasso)* "Rope's out! Not on you! On *him*! Hold *still*, the both of you!"
9. *(gang near, pre)* "Mr. *Calloway*. *(she enunciates it like a joke only he can hear)*"
10. *(Ch6, the Prosperity)* "I'll take the paddle wheel. You take the boiler deck. Meet me at the card salon. Bring nobody."
11. *(Ch7, if `romance_clementine`)* "Your flank's mine, Cornelius. It always was. You just kept running off with it."
12. *(Ch7, if not)* "I'm only here for the bounty. And to watch. Mostly to watch."

## 4.24 Bandits and rival gangs

### Bandits, generic (roadside gangs, rustlers, camp raiders) (26)
*Scruffy, opportunistic, resentful of the Grim Particulars' fame. Their barks are good tactical cues (they
shout their plans) and they are terrible at secrets.*
**Spot**
1. "Rider [POS]! Fancy boots! Rob the boots!"
2. "That's the Grim Particulars! The real ones! *(beat)* Rob 'em anyway!"
3. "Gold horse [POS]! That's worth more than our whole camp!"
4. "Two on the [POS]! One's old! Shoot the young one, the old one's already half done!"
**Flank**
5. "Go round the [POS]! I'll keep 'em talking! *(beat)* HELLO!"
6. "Flank 'em! Like coyotes! Like *smart* coyotes!"
7. "Get behind the wagon! The *back* of it! The back's the bit away from them!"
**Reload**
8. "Reloading! Don't nobody move! Including you!"
9. "Out! Lend me a bullet!" / "*Lend*? I want it *back*!"
10. "Loading! Somebody say something scary!"
**Cover**
11. "Behind the rocks! Quick!"
12. "Get down! They shoot *straight*! Who shoots straight?"
13. "Not those rocks! I hid the loot under those rocks!"
**Hurt**
14. "I'm hit! I'm getting out of banditry!"
15. "Wounded! This ain't worth a stagecoach!"
16. "I'm bleeding! Somebody get the tonic man!"
**FOCUS reactions**
17. "He's gone all still! That ain't natural!"
18. "Somebody said if he stands like that, you're already shot!"
19. "Why's he *posing*? Are we being *painted*?"
**Down**
20. "Got one! *(beat)* Was he one of theirs or one of ours?"
21. "Down! [POS] clear!"
**Throw**
22. "Throwing a stick! It's my *only* stick!"
23. "She's lighting *two*? RUN!"
**Retreat / Clear**
24. "Back! Back! They're the real ones!"
25. "We surrender! Can we join? We'd *count*!"
26. "We won! Take their— they don't have anything. Course they don't. They give it all away."

### The Tallgrass Boys (Orville Puckett and cousins) (8)
1. **ORVILLE:** "It's CASH CALLOWAY! Boys, we're getting robbed by CASH CALLOWAY! Don't shoot him! Shoot *near* him!"
2. **ORVILLE:** "Relocate the horses to the [POS]! Relocate them *quick*!"
3. **TALLGRASS COUSIN:** "Orville, he's coming round the sod house!" **ORVILLE:** "Then *wave*!"
4. **ORVILLE:** "Reloading! Cash, can you wait? I want to do this proper!"
5. **ORVILLE:** *(hit)* "He *shot* me! *Cash Calloway* shot me! *(delighted)* Somebody remember where!"
6. **ORVILLE:** *(FOCUS)* "Look at him go all still! Boys, that's the *famous* still!"
7. **TALLGRASS COUSIN:** "We're not rustlers! We're horse relocators! *(to the posse)* Same as you, but *faster*!"
8. **ORVILLE:** *(surrendering)* "Sign my hat? With the *gun*? Please?"

### The Parch Brothers (Elroy speaks; Delroy doesn't) (8)
1. **ELROY:** "Delroy says you're [POS]. He didn't say it out loud. He pointed."
2. **ELROY:** "Delroy's going round the [POS]. He didn't tell me. I can tell."
3. **ELROY:** "Reloading! Delroy's covering me! *(Delroy fires)* See? That's covering."
4. **ELROY:** *(Delroy hit)* "Delroy's hit! He didn't make a sound! He never does! I'm making it for him! AAAH!"
5. **ELROY:** *(FOCUS)* "Delroy says watch the stance. Delroy narrowed his eyes. That means *stance*."
6. **ELROY:** "Our stage! Delroy says it's our stage! He looked at it *possessively*!"
7. **DELROY:** *(nods)* *(subtitle: [Delroy nods])* *(systems: flank cue: Delroy has moved)*
8. **ELROY:** *(retreating)* "Delroy says we'll be back. *(beat)* He shrugged. That's a *maybe*."

### The Bottomfeeders, before the alliance (Ch6, `ch6_bottomfeeders`) (6)
1. **BOTTOMFEEDER:** "Skiff on the left channel! Gold horse in the bow! That's the rich one Ophelia wants!"
2. **BOTTOMFEEDER:** "Pole round the [POS]! Gators on the right, don't go right!"
3. **BOTTOMFEEDER:** "Reloading! Hold the boat steady! Not that steady!"
4. **BOTTOMFEEDER:** *(FOCUS)* "He's gone still in a *boat*! Nobody's that still in a boat!"
5. **OPHELIA:** "Nine tells, rich boy. Ten now. You hold a pistol like a teacup."
6. **OPHELIA:** *(after the alliance)* "Ironside launch [POS]! The gators got a union, and they're on strike! Shoot it yourself!"

### The Velvet Hand (Ch7, `ch7_the_velvet_hand`; allied, on Cash's side) (6)
1. **SÉVERINE:** "Guards at the [POS], darling. Two. One's a member of the Club. He'll be the slow one."
2. **SÉVERINE:** "Flank through the cloakroom. Nobody ever looks in the cloakroom."
3. **VELVET HAND THIEF:** "Reloading! *(producing a second pistol from a glove)* No I'm not."
4. **VELVET HAND THIEF:** "Down! Mind the Old Master— the *painting*, darling, not the butler!"
5. **SÉVERINE:** *(FOCUS)* "There. You see? You hold it like a fish knife. And *that* is how one uses a fish knife."
6. **SÉVERINE:** "Clear. Take only what's beautiful. Leave a card."

# 5. Honor reactions

Levels as in §1.3. These play (a) at camp when Cash walks past a member and his honor level has changed since
that member last spoke to him (one line, then a cooldown of one in-game day per member), and (b) in free roam
within 3 s of an honor-changing act witnessed by that member. Robbing H.T. property is honor-neutral
(`design/systems.md` §5.3, `rob_ht_property: 0`); those reactions are in `barks.json` `rob_harrowgate`.

The bible's cross-rules apply (6.2): at **low honor and low Cover** (Black Hat and `[THREADBARE]` or lower)
Pratt calls him "the Duke of Nothing"; at **high honor and low Cover**, the gang's suspicion gets
*confused* (lines marked ◊ replace the normal line when Cover is `[FRAYING]` or lower). Post-reveal lines (†)
play from Chapter 6 on; once they know who he is, his good and bad deeds mean something different to them.

### The Captain
| Level | Pre-reveal | † Post-reveal |
|---|---|---|
| Black Hat | "I don't need you to be good, Cash. I need you to be *ours*. Lately you're neither." | "A Harrowgate who robs widows. I'd have bet my farm against it. *(beat)* I did, didn't I." |
| Rough | "You're getting careless with people who aren't railroads. Step One was *never* that." | "Watch yourself. You've got a lot of family to take after. Don't." |
| Middling | "You'll do. That's the Big Lonesome motto. It's not a compliment out there either." | "Still deciding what you are. So am I." |
| Decent | "Folks in Adequate say you mended a fence before you robbed the bank. Good. Mend more fences." | "You do it quiet. The good. Your father did that, I'm told. *(beat)* I'm told a lot this year." |
| Saint | "The Territory's calling you a saint, Cash. Don't let it go to your head. Saints get *hanged*." ◊ "A good man who won't say where he's from. I've known two. One was a preacher. The other was a *liar*. I can't work out which you are." | "If you'd been this good *and* told me the truth, I'd never have let you leave. *(beat)* I'm letting you stay. Don't make me regret the order." |

### Lettie Crane
| Level | Pre-reveal | † Post-reveal |
|---|---|---|
| Black Hat | "You shot a man who was running, Cash. I'm not counting that one. Not on my hat." | "You've got the money to be anybody. You picked *that*?" |
| Rough | "You're shooting meaner. I can tell. Your groups are tighter and your face is looser." | "Every bad thing you do now, I know what you could've done instead. It's worse." |
| Middling | "Forty-one to forty. That's the only score I'm keeping today." | "Forty-three to forty-two. *(beat)* That's still the only score I keep." |
| Decent | "You gave the widow your share. Again. You don't even *have* a share." ◊ "You give money away like it's heavy. Who taught you money was heavy?" | "You give it away like it's heavy. *(beat)* It is heavy, isn't it. For you." |
| Saint | "I've been trying to find something wrong with you for five years. I'm running out of hat band." | "You're the best man I know, and you're *rich*. I'm going to need a minute to forgive the universe." |

### Deacon Moss
| Level | Pre-reveal | † Post-reveal |
|---|---|---|
| Black Hat | "That reminds me of a man I knew. Got everything he wanted. Lost everything else. *(beat)* Don't be him, son." | "Your family laid track over men. You're laying it over yourself." |
| Rough | "You're getting hard, son. Hard's not the same as strong. Took me forty years to learn that." | "A man with your money can afford to be kind. It's cheaper for you than anybody." |
| Middling | "You're all right. That's the most a man can say most days." | "All right, son. All right." |
| Decent | "Heard you carried a woman's groceries home in Adequate. *(beat)* Then robbed the train. Good order to do 'em in." ◊ "You've got good manners with poor folk, son. That's rarer than you'd think. *Specially* in a man who learned 'em somewhere else." | "Your father knew my name. You know everybody's. That's further than he got." |
| Saint | "That reminds me of a man I knew. Good all the way through. *(beat)* Wasn't me. I'm still working out who." | "He shook my hand and knew my name. You'd have done the same. You'd have done better. You'd have *paid* me." |

### Scholar Pratt
| Level | Pre-reveal | † Post-reveal |
|---|---|---|
| Black Hat | "*Homo homini lupus*, Cash. Man is a wolf to man. You're more of a... *ferret* about it." (at `[THREADBARE]` or lower:) "Evening, *Duke of Nothing*." | "You had every book in the world and you came out *this*. *(beat)* I had A to M and I came out better." |
| Rough | "*Malum in se*, Cash. That's Latin for— well, it's bad. It's *bad*, Cash." | "*Noblesse oblige*. It's French, it's in volume N, I've finished N. Look into it." |
| Middling | "*Medio tutissimus ibis.* You'll be safest in the middle. I've no idea who said it. It's on a sundial." | "*In medio.* Still in the middle. Still safe. Still dull." |
| Decent | "*Bonus vir*, Cash. A good man. That one I'm *sure* of." ◊ "A gentleman thief who *gives the money away*. You're a walking encyclopaedia entry and I can't find the letter." | "Good man. *Vir bonus*. Word order's flexible. *(beat)* You taught me that." |
| Saint | "*Sanctus*, Cash. They'll put you on a window. A stained one. I'll write the caption. In Latin. *Wrongly*, for your safety." | "A saint *and* a Harrowgate. *Rara avis.* It means a rare bird. I've checked it twice." |

### Hob Gallagher
| Level | Pre-reveal | † Post-reveal |
|---|---|---|
| Black Hat | "Biscuit won't come to you so quick now, friend. Horses know. They always know." | "She still comes to you. *(beat)* I don't know why. Maybe she knows something I don't." |
| Rough | "You rode her hard today. Harder than you needed. *(beat)* Don't do that, friend." | "You've got the best horse in the Territory and you're riding her like a man with somewhere to be. You don't. Not any more." |
| Middling | "Turnip Augustine likes you. He's never liked anybody. That counts for something." | "Turnip Augustine still likes you. He doesn't care whose son you are. Neither do I, much." |
| Decent | "Heard you pulled a mule out of a ditch for a stranger. Good. Mules remember." | "You'd make a good stud man, friend. You're patient with things that can't pay you back." |
| Saint | "If you were a horse, I'd breed you. That's the nicest thing I know how to say." | "If you were a horse, I'd breed you. *(beat)* You've got the papers for it. I've read them." |

### Dee Ruiz
| Level | Pre-reveal | † Post-reveal |
|---|---|---|
| Black Hat | "*(handing him a bowl, cold)* Eat. You're thin as a rich man's promise. You're *acting* like one too." | "I cooked for men like you. Twelve years. I didn't think I'd have to do it out *here*." |
| Rough | "You eat like a man who's angry at the spoon. Who are you angry at?" | "You're angry. Fine. Be angry at the *right* people. I've got a list." |
| Middling | "Eat." | "Eat." |
| Decent | "Somebody in town says you tipped a boy a dollar for holding your horse. *(beat)* Don't tip in my camp. I'll get ideas." ◊ "You tip like you've been tipped. *(beat)* Eat." | "You tip like a gentleman. That's fine. *Tip me.*" |
| Saint | "*(an extra spoonful, without comment)*" | "I know where you got your manners. I'm glad you kept them for the people who never got any." |

### Pip Lockwood
| Level | Pre-reveal | † Post-reveal |
|---|---|---|
| Black Hat | "Cash, you were mean today. Is that how outlaws act? *(beat)* I don't want to act like that." | "I copied you for three years. I'm going to stop copying *that* bit." |
| Rough | "Did that man deserve it? You always say a gentleman outlaw only hits people who deserve it." | "Manners are for the right people, Cash. You told me. *(beat)* That man was the right people." |
| Middling | "Can I come next time? I'll be quiet. I'll be quieter than you." | "Can I come next time? I'll be quiet. I'll bow. To the right people." |
| Decent | "You gave the old lady your hat! I'm going to give somebody *my* hat! *(beat)* Who needs a hat?" | "You're good *and* you're rich. That's two things I'm going to be." |
| Saint | "When I'm an enforcer I'm going to be exactly like you. Except taller. And with a castle." | "When I'm grown I'm going to be exactly like you. *(beat)* Can I have the castle *now*?" |

### Virgil Stokes *(pre-reveal only; after Chapter 5 see `camp_ep_10` and §4.21)*
| Level | Pre-reveal |
|---|---|
| Black Hat | "Your share's up this month. That's because you've stopped giving it away. I've noticed. I notice *everything*." |
| Rough | "You're costing us in reputation, Cash. Reputation's an asset. I can't put it in the ledger but I *feel* it going." |
| Middling | "Six dollars. Less camp. Less ammunition. Less that hat." |
| Decent | "You gave away your share again. Who *does* that? Men who've never been short. That's who does that." ◊ "Generous. *Very* generous. *(writing)* Generous like a man who's got more somewhere." |
| Saint | "The whole Territory loves you, Cash. That's not an asset. That's a liability you haven't called in yet." |

### Goldie Pike
| Level | Pre-reveal | † Post-reveal |
|---|---|---|
| Black Hat | "You're a little stick that thinks it's a big stick, Cash. That's how you lose fingers." | "You could buy a whole mountain and you're blowing up *people*. That's not even *interesting*." |
| Rough | "You're running hot. I know hot. I *live* hot. Cool off before you go off." | "Careful. You've got more fuse than most men. Doesn't mean you have to light it." |
| Middling | "Nice and stable. That's a compliment! I don't give it to *anything*!" | "Stable. Like good gelatine. *(beat)* That's a big compliment from me." |
| Decent | "You saved the powder wagon's mule. I saw! Everybody else was saving the powder!" | "You're a good egg, Cash. A *rich* good egg. Hard-boiled. Gold yolk." |
| Saint | "They're calling you a saint in town! I've never blown anything up with a saint! Let's *try*!" | "A saint with a *quarry's* worth of money. Do you know what we could do for people with that much NITRO—" |

### Lucky Rufus Bell
| Level | Pre-reveal | † Post-reveal |
|---|---|---|
| Black Hat | "Bad things keep happening to you lately, Cash. *(beat)* No. You keep *happening* to people. That's the other way round." | "I've had a lot of bad luck. I never once *made* any. You're making it." |
| Rough | "You're having a rough patch! I know rough patches. You come out the other side. Usually down a well." | "Rough patch. You'll be fine. You've got money. Money's like luck that doesn't run out." |
| Middling | "Good day? Mine was fine! Nothing fell on me! Well, a small thing." | "Good day? Mine was fine. *(beat)* Nothing's ever gone right enough for me to hide. Still true. Still fine." |
| Decent | "You pulled me out of the creek again! That's eleven! I'm keeping count like Lettie!" | "You still pull me out of creeks. A rich man doesn't *have* to pull people out of creeks." |
| Saint | "People say you're lucky, Cash. You're not lucky. You're *good*. Luck's what you call it when you can't see the good." | "You're the only man I know who had everything go right and *still* turned out nice. *(beat)* That's the luckiest thing I ever saw." |

### Amos and Absalom Hart *(paired; they always react together)*
| Level | Pre-reveal | † Post-reveal |
|---|---|---|
| Black Hat | **AMOS:** "We're leaving that out of the Ballad." **ABSALOM:** "We're leaving *you* out of the Ballad." **AMOS:** "...We're not. But we *thought* about it." | **AMOS:** "The verse this week is in a minor key." **ABSALOM:** "It's in a *disappointed* key." |
| Rough | **ABSALOM:** "That needs a darker verse." **AMOS:** "There's no darker verse." **ABSALOM:** "There is now." | **ABSALOM:** "Rich man behaving badly. *(beat)* That's every song. We wanted a different song." |
| Middling | **AMOS:** "Verse twelve." **ABSALOM:** "Verse thirteen." **AMOS:** "Nothing happened in twelve." **ABSALOM:** "That's why I skipped it." | **AMOS:** "Verse twenty." **ABSALOM:** "Still scanning?" **AMOS:** "*Never*." |
| Decent | **AMOS:** "Gave the widow the wages. That's a chorus." **ABSALOM:** "It's a *good* chorus." | **ABSALOM:** "He gave away a fortune *a piece at a time*. That's a song you can sing *slow*." |
| Saint | **AMOS:** "We can't write him any better." **ABSALOM:** "We tried. It sounded like a *hymn*." | **AMOS:** "Final verse is accurate." **ABSALOM:** "It's the best verse." **AMOS:** "It's the *shortest*." |

### Nell Barlow
| Level | Pre-reveal | † Post-reveal |
|---|---|---|
| Black Hat | "You're driving people off the road now, Cash. That's not driving. That's *bad driving*." | "You could've bought a railroad and you're running people down. *(beat)* That's the worst thing I can say about anybody." |
| Rough | "You took that bend too hard today. On purpose. I could hear it." | "Slow down. You've got nowhere to be. That's the one luxury you never tried." |
| Middling | "Three minutes fifty from the bank. Average. Average is good! Average gets home!" | "Three fifty. Average. *(beat)* For a man with his own engine." |
| Decent | "You stopped for the stage that threw a wheel. Cost us eleven seconds. Worth it." | "You stop for wrecks. A man who owns trains stops for wrecks. *(beat)* Good. Do that when you own them." |
| Saint | "If you were an engine you'd be the kind they put on a postage stamp." | "Give me a train, Cash. *(beat)* No. Don't. *Lend* me one. I'll bring her back clean. I'll bring her back *better*." |

### Corny Webb
| Level | Pre-reveal | † Post-reveal |
|---|---|---|
| Black Hat | *(ITK)* "Sir. The agency will deliver you regardless. I'd prefer they delivered someone I'd met." *(not ITK)* "Some birds, Captain. Nothing to report. *(he does not look at Cash)*" | "Rule one: the client is never to be harmed, embarrassed or late. *(beat)* There's nothing about the client harming *others*. I've written to them about it." |
| Rough | *(ITK)* "I've had to smooth over three things this week, sir. Usually it's one. And they're usually *forks*." | "I'm not sleeping again, sir. That's your fault this time." |
| Middling | "Certainly, Cash. Nothing to report." | "Certainly, Cash. Status: responsive." |
| Decent | *(ITK)* "I've filed a report, sir. 'Subject was kind to a stranger.' I've filed it under 'reasons'." | "The agency has a file on you, sir. It's very thick. Most of it's people you were kind to. They don't know what to do with that." |
| Saint | *(ITK)* "Forty-one heirs, Mr. Wren says. I've only met one. I think I got the best." | "I'm going to resign, sir. *(beat)* Not today. But I've written the letter. It's very short. It says *I liked it here*." |

### Old Wick
| Level | Pre-reveal | † Post-reveal |
|---|---|---|
| Black Hat | "I knew a man like you. Rode with him in 'forty-eight. Hanged in 'forty-nine. Good teeth." | "I knew your father. He'd have been ashamed. *(beat)* He'd have hidden it well." |
| Rough | "—and that's when Jack said, 'Wick, I'm going bad.' I said, 'You went bad in Tuesday, Jack.' *(beat)* Who are you?" | "Your grandfather was rough. The first one. Bought a ferry and everything it could see. *(beat)* You've got his chin." |
| Middling | "I knew your father." | "I knew your father." *(it's true now; nobody says anything)* |
| Decent | "Fella helped me across the creek in 'fifty-one. Looked just like you. *(beat)* Might've been you. I forget what year it is." | "Your father was decent when nobody was looking. Opened a line at Fair Enough in 'sixty-eight. Shook every hand. *(beat)* I was there. I was always there." |
| Saint | "I've ridden with saints. Two of 'em. Both died broke. *(beat)* You'll be all right. You've got nothing to lose." | "A saint with forty million. Never seen it. *(beat)* Seen everything else." |

### Hen Okafor
| Level | Pre-reveal | † Post-reveal |
|---|---|---|
| Black Hat | "Your tracks are getting deeper. Men who carry a lot leave deep tracks." | "You're leaving a trail anybody could follow. Including the people you're hurting." |
| Rough | "Rider. Ours. Angry. *(beat)* You." | "You know where you're going now. Doesn't mean you're going there well." |
| Middling | "*(nods)*" | "*(nods)*" |
| Decent | "Widow in Adequate followed your tracks home to thank you. I sent her back. *(beat)* You're welcome." ◊ "You do good like it costs you nothing. Things that cost nothing come from somewhere." | "Rider. Ours. Tired. Did right. *(beat)* You." |
| Saint | *(ITK)* "I always knew where you were going. Toward trouble. *(beat)* Turns out it was other people's." *(not ITK)* "I've tracked a lot of men. You're the first one whose trail gets *cleaner*." | "I waited five years for you to tell me. *(beat)* You told me with everything else first." |

# 6. Cash's free-roam monologue

Spoken quietly by Cash to himself (or to Biscuit) when the trigger fires in free roam, never within 15 m of a
gang member before the reveal (the line is skipped, not swapped). Cooldown: 90 s globally, 20 min per line.
Range tags: **Early** = Ch1 to 3, **Mid** = Ch4 to 5 (to the reveal), **Late** = Ch6 onward, **Ep** =
epilogue. Untagged lines play anywhere. These extend `barks.json` `weather_rain` and `camp_idle` without
repeating them.

## 6.1 H.T. property

**An H.T. train passing**
1. "Eastbound express. Dining car's on the third coupling. The sole's good. The soup is not."
2. "That's one of ours. Theirs. Ours. *(beat)* It's a train."
3. "Look at her go. I used to wave at those from the nursery window. Nobody waved back. Nobody's *supposed* to wave back."
4. "Number Four. Fifty-one miles an hour on opening day. I was twelve. I was sick on a bishop. *(beat)* Separate events."
5. *(Early)* "If anybody asks, I've never seen a train. Remarkable things. Steam, apparently."
6. *(Mid)* "Every one of those carries something with my name on it. I'd like one that didn't."
7. *(Late)* "Hello. You can stop pretending you don't know me."
8. *(Ep, `[PEOPLE]`)* "Not ours. *(beat)* That one's ours. The one with the horse in the window."

**A depot, water tower or bridge with the H.T. crest (winged locomotive over a capital H)**
9. "Winged locomotive. Locomotives don't fly. Grandfather thought they ought to."
10. "Maroon and gilt. Mother chose the gilt. Father chose the maroon. They didn't speak for a month."
11. "*Celeritas et fides.* Speed and faith. *(beat)* We've had a lot of speed."
12. *(after `ch5_hindsight`)* "Somewhere on this line Father moved a survey to save a town and never told anybody. *(beat)* I didn't know he did things he didn't tell anybody. *(beat)* Hm."
13. *(Late)* "No railman's name on that plaque. Just ours. That's going to change."

**A company store**
14. "*Scrip accepted.* Paper that's a promise to pay you in more paper. I learned that this year. I'm thirty."
15. *(after `ch3_company_town`)* "I could buy this store. I could buy this store and give it away. *(beat)* I'd need to stop being nobody first."

**A Harrowgate Savings & Trust branch**
16. "Marble floor. Clock four minutes fast, so the customers feel late. That was Uncle's idea."
17. "There's a book in there with my signature in it from when I was twenty-one. It's very confident. I don't know that man."
18. *(Mid)* "My money's in there. Well. *A* money's in there. Mine is everywhere."

**A payroll coach or track gang**
19. "Track gang. Somebody's laying rail in this heat for a dollar and a quarter. *(beat)* I know the number. That's the problem with me. I know the number."
20. *(honor Decent or Saint)* "If I rob it, the men don't get paid. I'll rob the dining car. Nobody misses the soup."
21. *(honor Black Hat)* "It's mine either way. I'm collecting early."

**An Ironside post (grey coats, iron badges)**
22. "Grey coats. Uncle's men. He'd call them *a protective measure*. He calls everything a measure."
23. *(after `ch3_night_shift`)* "Alive not required. *(beat)* I've been not required before. Never quite like that."

**The Courtesy, glimpsed coupled to a train (Ch1 to 5)**
24. "There she is. Bath, barber's chair, a library. Pomfrey's in there right now ironing a shirt I'm not wearing yet."
25. "I could be asleep in there in an hour. In sheets. *(beat)* Keep riding, Biscuit."

## 6.2 Weather

**Rain** *(barks.json has the generic rain set; these are regional and chaptered)*
26. *(Buttermilk Valley)* "Rain on the orchards. At home they'd be bringing the cushions in off the terrace. Six footmen. One cushion each."
27. *(Whisperpines)* "Rain in the pines. Smells like the inside of a church that's been sawn down."
28. *(Mid)* "Rain. Good. Washes the soap off. The soap off *me*, I mean, not the world."
29. *(Late, Mudcat Bayou)* "Rain on the bayou. Doesn't make it wetter. Just makes it *louder*."

**Thunderstorm**
30. "Thunder. Somewhere Rufus is standing next to a tree."
31. "Easy, ma chère. It's only the sky. Showing off. Like Father at a board meeting."
32. *(Late)* "Lightning on the water. Mother would call it 'theatrical'. Mother would mean it as praise."

**Fog** *(Whisperpines dawn, Mudcat Bayou, Grand Terminus harbour)*
33. "Fog. Can't see ten feet. The agency can't either. *(beat)* They'll have brought a lantern with a bow on it."
34. *(Grand Terminus)* "This is the fog I grew up in. Coal and river. I used to pretend I was a pirate in it until a tutor found me. He always found me. He had a *map* of me."

**Snow** *(Hollerhorns)*
35. "Snow. The Hall had a sleigh with bells. Out here only Ironside has bells. On their *horses*."
36. "Cold. I'd pay a thousand dollars for a fire. *(beat)* I could, actually. Don't think about it."
37. "Snow on the stamp mill. Very quiet. Like a house where everyone's gone to the country."

**Heat** *(the Scorch; ties to the Heat meter)*
38. "Hot enough to cook an egg on the saddle. Don't, Biscuit. That wasn't a suggestion."
39. "I'm wearing a waistcoat in this. Habit. Terrible upper-class habit."
40. *(Mid)* "Shade. I've never wanted anything so much that I couldn't buy. *(beat)* Well. One other thing."

**Wind and dust**
41. "Dust storm. Bandana up, mouth shut. Two things Nanny always wanted from me."
42. "I can't see. Lead, ma chère. I trust you completely. I always have. You've never once asked me for money."

**Clear night**
43. "There's the Swan. The tutor taught me that one. Most useful lesson I ever had, and I've never thanked him."
44. "Stars. Lettie says there are more out here than anywhere. There aren't. There's just no roof."
45. *(Late)* "Same stars over the Hall. Mother's probably looking at them. *(beat)* She's probably *correcting* them."

**Sunset**
46. "Sundown. At home this is when the dressing gong went. I can still hear it. Can't hear anything else, out here. That's the point."
47. "Apricot, Mother would call that. Out here they call it 'evening'."
48. *(Early)* "Another day nobody found out. That's a good day. Isn't it?"
49. *(Mid)* "Every sunset I don't go home is a little lie I don't have to tell. That's how I've been counting."
50. *(Late)* "First sunset without a secret in my pocket. Sun's the same. Pocket's lighter."
51. *(Ep)* "Second Thoughts. Good name for a town. Good name for a man."

## 6.3 Posters

**His own wanted poster (the potato sketch, Ch1)**
52. "That's not a good likeness. My jaw is much more noble. *(beat)* Don't think about why you know that."
**The noble-cheekbones poster (from the end of Ch1)**
53. "They've given me bearing. I worked very hard to lose my bearing."
54. "Five hundred dollars. *(beat)* Is that a lot? For a man? I know what it is for a horse."
55. *(later revision)* "'Smells of lavender.' *(beat)* That was the Courtesy. I want that on the record."
**The Plunkett reward poster ("REWARD for the SAFE RETURN of a GENTLEMAN... answering to 'Cornelius'")**
56. "'He may be dressed as a cowboy. He is not a cowboy.' *(beat)* Rude. Accurate. Rude."
57. *(Early)* "Answers to Cornelius. So does Corny. They'll have to be more specific."
58. *(Late)* "Answers to Cornelius. *(beat)* I do now. Out loud."
**The gang's posters**
59. *(the Captain's poster)* "'For Steps One through Eleven.' She'll have that framed."
60. *(Rufus's poster, $5)* "Five dollars. 'Approach with sympathy.' *(he takes it down and folds it into his coat)* He'll want this."
61. *(Old Wick's poster)* "Previous reward, one mule. *(beat)* That was a *good* mule, probably."
**Bligh's count sheet (posted in Marshal Service offices)**
62. "Count fourteen. She keeps adding them. I think it's how she says she cares."
**After the reveal: newspapers and broadsides with his real name**
63. *(Late)* "*Cornelius Phineas Harrowgate the Fourth, alias Cash.* 'Alias Cash.' Like Cash was the lie."
64. *(Late)* "They've used the christening typeface. Harrowgate Roman. They cut it for me. It looks *wonderful* on a wanted poster."

## 6.4 His old life

**Harrowgate Hall, seen from anywhere in Buttermilk Valley**
65. "Ninety-six rooms. I had four of them. I liked the stairs best. Nobody could hold a meeting on the stairs."
66. "There's the long gallery. Every Harrowgate on the wall, looking disappointed in oil."
67. *(Ch2, night)* "Somebody's left a lamp on in the east wing. Grisewood. He'll have laid out my riding things."
68. *(Ep, Chairman endings)* "Home. *(beat)* I'm going to take every portrait down and hang one of the gang. Badly painted. By Pip."

**A post office**
69. "There'll be a letter in there. There's always a letter. *'Cornelius. Stand up straight.'*"
70. *(Mid)* "How many weeks now? Two hundred and thirty. She's never missed one. I've never answered one. *(beat)* One of us is the outlaw."
71. *(Late, after writing back in `ch6_nobody_watching`)* "She'll have it by now. Four sentences. She'll have them framed. *(beat)* She'll have them *corrected*, then framed."

**A fencing or duelling ground, a gymnasium, a dance hall**
72. "*Posture, young master.* Fontcourt. I can still feel the cane on my elbow. He never hit me. He just *held it there*."
73. "A dance floor. Sprung. I can feel it through my boots. I'd know a sprung floor through a *coffin*."

**A fine house or hotel (Grand Terminus, Last Resort)**
74. "Brass doorknobs polished the wrong way. Grisewood would weep."
75. "That's a good hotel. I was christened in the cathedral down the road and they held the breakfast here. I was very small and somebody gave me a spoon to hold and I've never really put it down."

**Children playing**
76. "Boys with a hoop and a stick. I had a hoop. And a tutor for the hoop."
77. *(Late)* "Pip's going to be all right. He's going to be *better* than all right. He's going to bow to people and then rob them. Perfectly."

**Money (handling coins, a store counter)**
78. "Nickel. Dime. The small one's worth more. Who designed that. Who *designed* that."
79. *(Early)* "Forty dollars in my pocket and I can't tell you which coins they are. I can tell you the bond yield of the H.T. To two decimal places. Four point one three."
80. *(Late, after `ch6_crawdad_landing`)* "Forty cents. I can still see the man who gave them to me. That's the only money I've ever been able to see."

**Lonely moments (camping alone, a long ride)**
81. "Six years. I used to think I'd run *from* something. Turns out I ran *to* something. I just didn't stop to look at it till it was gone."
82. *(Mid)* "Hen knows. Dee knows. Corny knows. I've started counting who knows like Virgil counts money."
83. *(Late, Ch6 before the vote)* "Biscuit. If they don't take me back. *(beat)* We'll go anyway. We'll go where they are, and stand a bit off. Like Deacon at the back of the church."
84. *(Ch7)* "Tomorrow they'll call my name in a room with every railroad in the country in it. *(beat)* I've never once answered to it in public. Not once since I was nine."
85. *(Ep)* "I used to think I wanted the fun to never stop. It hasn't. *(beat)* I just know who's paying for it now. Mostly me. That's the fun part."

## 6.5 Other triggers

**Seeing a Plunkett agent in the distance**
86. "Bowler hat at two hundred yards. Either a Plunkett or a very formal mushroom."
87. "There's a string quartet behind that rock. I can hear the cellist tuning. *Flat*."
**Seeing Barty in disguise**
88. "That [DISGUISE] has shoes on, Barty."
89. *(Ch7, after `ch7_terminus_by_night`)* "That's Barty. *(beat)* Thank you, Barty. *(Barty, hearing, falls out of his disguise in joy.)*"
**Riding back into camp**
90. *(Early)* "Home. Same stew. Best house I ever lived in and it hasn't got walls."
91. *(Mid, `[THREADBARE]` or lower)* "Home. *(beat)* For now."
92. *(Late)* "Home. They kept my bedroll by the fire. Somebody moved it back. I think it was Dee. I think she'd hit me if I said so."
**Muddying Biscuit (Cover action, pre-reveal)**
93. "Sorry, ma chère. Five more years of this and I'll buy you a bath made of gold. *(beat)* Don't tell anybody I said 'buy'."

# 7. New characters, canon notes, counts

## 7.1 New characters

**No new named speaking characters.** Every named speaker in this file is canon (`repo-canon/characters.md`) or
was introduced by a chapter writer (`plot-additions/*.md`, `missions/*/_characters*.md`): Caleb Quarle,
Flapjack, Séverine Lisle, Ophelia Gristle, Orville Puckett, Elroy and Delroy Parch, Granny Sorrow, Grisewood,
Winnie Harrowgate, Agent Primrose Dove, Agent Quentin Kettle, Lieutenant Gideon Hask, Sergeant Gault, Sergeant
Voss, Superintendent Lyle-Ransome, Deputy Marshal Gage, Sheriff Fitch, Marshal Bligh, Mr. Pomfrey.

Unnamed generic speakers (no id needed): TALLGRASS COUSIN, BOTTOMFEEDER, VELVET HAND THIEF, POST CLERK,
PASSENGER (Landing woman), and the generic faction grunts in Part 4.

Non-speaking names introduced (horses and an invented lie; checked against every file under `story-v2/`):
| Name | What | Where |
|---|---|---|
| Hazel Dorothea | Hob's full name for the lead grey of the *Tableland Flyer* | camp_c5_17 |
| Marigold Esmeralda ("Motive Unit One") | the Exposition's indoor-monorail horse, who must be asked nicely | camp_c7_10 |
| "the Duchess of Furlong" | Corny's invented fiancée (a lie told for Cash's Cover) | camp_c3_15 |

## 7.2 Canon notes (additions for the story lead to accept or veto)

1. **Honor levels for writers.** Five writing levels (Black Hat, Rough, Middling, Decent, Saint) map onto the
   seven Decency bands in `design/systems.md` §5.2 (table in §1.3). "Saint Cash" and "the Parson" are the gang's
   teasing names at high honor; "the Duke of Nothing" stays Pratt's, at low honor and low Cover (bible 6.2).
2. **FOCUS tell.** Cash's FOCUS stance (fencer's line, off hand behind the back, the watch tick) is learnable by
   enemies: the agency from `ch1_cordially_invited`, Ironside from `ch3_gilded_comet` (briefed on "the slow draw"),
   lawmen from `ch3_sawmill`. A shouted warning exposes the shouter for 0.5 s (systems to tune). Saying "*En
   garde*" costs Cover only in scripted moments (bible 6.5).
3. **Rufus draws fire.** Systems suggestion: +15% enemy target preference on Rufus. It's his curse, and it makes
   him a useful fight companion.
4. **Sergeant's barks are cues** (agent, Ironside, lawman, bounty hunter, flank, dynamite). He likes Barty, alone
   among agents. He is never killed.
5. **"Under the Stilts."** An optional Ch6 night activity: Cash poles a skiff under Stiltwater and overhears the gang
   talk about him (camp_c6_16 to 20). Spotting him ends it with no Trust cost.
6. **Corny cannot sleep in exile** (consistent with `missions/ch6/`); he naps again, openly, after `ch6_the_vote`
   and on the quay in `ch7_the_eve`. This is the fourth turn of the napping gag (comedy rule 5).
7. **Lettie chooses not to see** (camp_c4_19: "I'm not counting the gentleman"). This is the single line where she
   lampshades her own blindness out loud; it keeps her ineligible for Hard Questions (bible 6.1).
8. **Cash takes the brochure handwriting for Lettie** in `ch5_grand_reopening` (flag `cash_covered_lettie`):
   the only slip in the game he claims for someone else. Optional payoff in `ch6_rain_check`.
9. **Lady Pennywhistle was "Aunt Effie"** to the Harrowgate boy (a courtesy aunt). Used once, as a Ch2 slip.
10. **Old Wick held the chain** on the Territory boundary survey of 1849 (one more true story).
11. **Pratt finishes N** in the epilogue: *Nitroglycerine*, four pages. Goldie is enchanted (camp_ep_14).
12. **The Captain sings once** (song 8, epilogue, one line, off key), then declares Step Fifteen: nobody mentions it.
13. **Odds on the heir** move across the chapters: 9 → 7 → 9 → 11 → 14 → 4 → 9 → 12 → 20 to 1 (table in
    `side/newspapers.md`). The Ch7 start at 9 to 1 matches `ch7_odds_on`.
14. **Steps.** Camp lines follow the chapter writers' numbering, including the Captain's double "Six and a Half"
    (Ch3 scrip store and Ch4 dividend), which Nell complains about (camp_c4_17). Step Fifteen is new and is a joke.

## 7.3 Contradictions resolved
- `design/systems.md` names the honor meter **Decency** and `design/gunplay.md` calls slow time **the Gilded Hour**;
  the story canon (bible) says honor and FOCUS. Dialogue uses the bible's names; the mapping is stated in the head
  of this file.
- Horse bond uses `design/horses.md` §e.1 levels 0 to 5 (Strangers to Kindred) rather than the earlier draft's five
  tiers. Because Biscuit has carried Cash for six years, low bond is written as Biscuit being *offended*, not
  unfamiliar.
- The name of Lettie's river follows `ch6_rain_check` (the river at the Hall renamed Cornelius).
- The Last Resort bank manager is canon Horatio Pellow (`missions/ch5/_characters_repo.md`).

## 7.4 Counts

| Item | Count |
|---|---|
| Ambient camp conversations | **190**: Coyote Elbow 22 · Applejack Orchard 23 · Sawdust Hollow 25 · Frostbite Ridge 22 · Mild Peril 24 · Crawdad Landing exile 15 + Stiltwater 11 (26) · Grand Terminus (Imperial Opera House) 25 · Turnback Hollow 23 |
| Conversations with Cover-tier variants (Ch1 to 5) | 22 (one of them is the `[THREAD]` Hard Questions warning, in 4 variants by member) |
| Conversations with Trust variants (Ch6 to 7) | 9, plus In the Know and flag variants throughout |
| Chores with dialogue | 32 (Ch1 5, Ch2 4, Ch3 4, Ch4 4, Ch5 4, Ch6 4, Ch7 4, Ep 3) |
| Campfire songs with original lyrics | **8**: "Leave a Receipt", "Applejack", "Hush Creek", "Lamp Oil", "Some Risk", "Low Water", "All Lines End Here", "Turnback Hollow" |
| Cash's near-slips (Ch1 to 5) | 39 (8 + 8 + 8 + 7 + 8), plus 16 post-reveal "honest tell" lines (Ch6 6, Ch7 5, Ep 5) and 21 interruption lines |
| Horse bonding lines (Cash and Biscuit, bond 0 to 5) | 75, plus 11 other-rider exchanges |
| Combat barks, gang | **460**: Cash 40, Captain 28, Lettie 28, Deacon 26, Pratt 27, Hob 26, Dee 26, Pip 26, Virgil 26, Goldie 27, Rufus 26, Amos 25, Absalom 25, Nell 26, Corny 26, Wick 25, Hen 27 (every member ≥ 25), plus Sergeant's 10 bark cues |
| Combat barks, Plunkett | 84: Lasso Brigade 30, Wren 14, Mabel 14, Barty 14, Mr. Quiet 12 cards |
| Combat barks, Ironside | 66: generic 30, Coldwell 14, Hask and sergeants 12, Virgil (enemy) 10 |
| Combat barks, lawmen | 60: generic 28, Bligh 16, Fitch 8, Gage 8 |
| Combat barks, bounty hunters | 38: generic 26, Clementine 12 |
| Combat barks, bandits and rival gangs | 54: generic 26, Tallgrass Boys 8, Parch Brothers 8, Bottomfeeders 6, Velvet Hand 6 |
| **Combat barks, total** | **772** (incl. Sergeant's 10 cues) |
| Honor reactions | 145 lines (14 members × 5 levels × pre and post, Virgil 5 pre only) + 7 ◊ confused-suspicion variants |
| Cash's free-roam monologue | 93 lines |
| New named speaking characters | 0 |

Companion file: `side/newspapers.md` (40 newspaper entries, odds table, counts).
