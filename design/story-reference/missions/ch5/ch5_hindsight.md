# ch5_hindsight: The Ghosts of Hindsight

| Field | Value |
|---|---|
| Chapter | 5 (new mission; slots after `ch5_fort_contrition`, before `ch5_taking_the_waters`) |
| Giver | "Lucky" Rufus Bell (by being haunted) |
| Start | Mild Peril, dusk; then Hindsight, a ghost town in a side canyon 4 km west |
| Prerequisites | `ch5_fort_contrition` |
| Unlocks | `ch5_taking_the_waters`; Hindsight as a safehouse (fast travel, wanted cool-down) |
| Teaches / showcases | night stealth with a lantern; following sound cues (the twins track a trombone by ear); a non-lethal "haunting" prank mini-game against a Marshal's posse |
| Length | 25 to 35 minutes |
| Reason to exist | The freed pair need a place to hide from the Marshal for a night. The chapter needs one spooky, funny night before the spa missions. And Cash needs to see, once, his father's handwriting doing something decent, then his uncle's undoing it. |
| Best laugh | A coffin sneezes. **CASH:** "Bless you." **COFFIN:** "Thank you." *(beat)* "Oh, drat." |

**Cast present:** Cash, Rufus, Amos, Absalom, the **freed pair** from `ch5_fort_contrition` (Virgil and
Goldie if `cave_saved == hob_pip`; Hob and Pip if `cave_saved == virgil_goldie`), Deputy Marshal Gage
(Part 5). New: Mayor Erasmus Dole, Mrs. Hester Quayle, Bea Quayle, "Whispering" Lemuel Tansy, the
Reverend Josiah Wainwright.

---

## Part 1: Rufus has been haunted

**[Mild Peril, dusk, the evening after the jailbreak. The freed pair sit by the fire wrapped in blankets
eating Dee's stew like it's a sacrament. The CAPTAIN is at the lookout with her spyglass. RUFUS walks
into camp with flour on his hat, his shoulders, and one eyebrow. He is beaming.]**

> **RUFUS:** I've been haunted!
> **DEE:** You've been in my flour.
> **RUFUS:** No, the ghost put me in the flour. Over in the side canyon, the old town. I went for firewood and a lantern floated past me and a voice said, "Leave this place, Rufus Bell." It knew my *name*, Dee. And then a bucket fell on me.
> **CASH:** A ghost dropped a bucket of flour on you.
> **RUFUS:** It was very well organised.
> **CAPTAIN:** *(lowering the spyglass)* Children. Marshal's posse is out of Fort Contrition and they're riding grids. They'll be at our canyon mouth by sunup, and they'll be looking for two people in particular. *(She looks at the freed pair.)* Those two can't be here at dawn. What's in the side canyon, Rufus?
> **RUFUS:** A town! And a ghost. And my firewood. I left the firewood.

**Freed-pair line (variant):**
- **If Virgil and Goldie:** **GOLDIE:** "A GHOST TOWN? Do they have a mine? Ghost towns always have a mine. A ghost mine's got ghost dynamite. Old dynamite *sweats*, Cash, it's very exciting." **VIRGIL:** *(not looking up from his stew)* "Do ghosts charge rent? I'm asking for the ledger."
- **If Hob and Pip:** **PIP:** "A GHOST TOWN? Is it real ghosts? Cash, do you believe in ghosts? Do outlaws? Do outlaws BECOME ghosts? Can I be one?" **HOB:** *(softly)* "Ghosts don't scare horses, friend. Horses scare ghosts."

> **CAPTAIN:** Cash. Take Rufus, the twins and our two guests. Find the ghost. Make friends with it, or make it leave. Either way, I want those two sleeping under a roof the posse won't look under.
> **AMOS:** Why us?
> **CAPTAIN:** Because the ghost's got a trombone, Amos. Rufus heard it. And you two are the only people in this camp who can follow a tune in the dark.
> **ABSALOM:** *(insulted, to Amos)* A *trombone*.
> **AMOS:** *(also insulted)* Some people have no shame.

---

## Part 2: Hindsight by night

**[A narrow side canyon opens into a single street of fourteen buildings, mostly roofless: a saloon, a
boarding house, a schoolhouse the size of a woodshed, a church with no roof and a bell tower with no
bell, an undertaker's parlour with all its windows intact. Moonlight. A breeze that sounds deliberate.
The town-line sign: HINDSIGHT. Underneath: "We should have known."]**

### 1. Follow the lantern
- **Stealth, night:** carry the lantern lowered (less visibility, slower walk) or raised (see further,
  be seen). HUD hint: `Lower your lantern to stay unseen. Listen for music.`
- A lantern floats across the street at head height. Nobody holds it.
  > **RUFUS:** *(delighted, whispering)* That's him. That's my ghost.
  > **CASH:** It's on a line.
  > **RUFUS:** Where?
  > **CASH:** Fishing line. From the saloon roof to the church.
  > **ABSALOM:** *(squinting)* Four-pound test. Good line.
  > **AMOS:** You don't fish.
  > **ABSALOM:** I *notice*.

**Whispers (play from hidden voice tubes as the player moves; LEMUEL):**
- "Leeeave Hindsiiight..."
- "Rufus Beeell... you left your firewood..."
- "The tall one... your boots are too niiice..." *(CASH: "That's personal.")*
- "The one with the fiddle... you're flaaat..." *(AMOS stops dead. ABSALOM, radiant: "I LOVE this ghost.")*
- "Why do you sleep with your hands folded, like a man laid out..." *(CASH: "How does the ghost know THAT?")*

### 2. Follow the trombone
- A long, wavering trombone note drifts from somewhere. **Sound-cue mechanic:** the twins take turns
  pointing. Amos points correctly; Absalom points 30 degrees off and insists. The player chooses whom to
  follow at three junctions (following Absalom leads into a harmless trap: see below).
  > **AMOS:** Church.
  > **ABSALOM:** Schoolhouse.
  > **AMOS:** It's coming from the church, it's got a reverb on it, there's no roof, that's a *church* reverb.
  > **ABSALOM:** It's flat. Flat comes from schools.
- **Traps (cartoon, cumulative, always hit Rufus if he is within 3 m, never Cash):** a flour bucket; a
  sheet dropped from a balcony; a swinging sign that reads REPENT on one side and CLOSED on the other; a
  tin-can rattle line. Rufus reports each one.
  > **RUFUS:** *(under a sheet)* I'm fine! It's quite cosy!
  > **RUFUS:** *(flour again)* Same bucket! I think it's the same bucket! They're reusing the bucket!

### 3. Optional: answer the whisper
- If the player stops and shouts back at a whisper (`[INTERACT: answer]`):
  > **CASH:** *(shouting)* WHAT?
  > **[A flurry of sheets, bells and a trombone glissando. A bucket of flour lands on CASH. Fade to black.]**
  > **RUFUS:** *(dusting him off, matter-of-factly)* The rule is you don't answer. I answered. I learned.
- Checkpoint. **Scrubbed status is removed if present** (flour counts as dirt; this is the only bucket in
  the game that improves Cover: +1).

### 4. Flour footprints
- Small footprints in flour lead to the boarding house. Through the window: **BEA QUAYLE**, ten, all
  elbows, a sheet folded over one arm, counting strips of bacon into a cocoa tin labelled GHOST FUND.
  > **PIP** *(if present)*: She's got bacon. That's Dee's bacon. I know Dee's bacon, it's cut thin because Dee hates us.
  > **GOLDIE** *(if present)*: She's got a TIN. Little girls with tins are the most dangerous thing in the world. I was one.

---

## Part 3: The undertaker's parlour

**[The undertaker's parlour, the only building in town with glass in the windows. Coffins stand upright
along the walls like guests at a party nobody's enjoying. The lantern goes out. In the dark, one coffin
sneezes.]**

> **CASH:** Bless you.
> **COFFIN:** Thank you. *(beat)* Oh, drat.

**[The coffins open. Out step: MAYOR ERASMUS DOLE, tall, stooped, stovepipe hat, the voice of a stage
tragedian who has been waiting years for an audience; MRS. HESTER QUAYLE, stout, an ear trumpet she
holds like a cudgel; BEA QUAYLE, ten, sheet over one arm; "WHISPERING" LEMUEL TANSY, very small, unable
to raise his voice above a whisper by any means; and the REVEREND JOSIAH WAINWRIGHT, holding a trombone.]**

> **DOLE:** *(arms spread, booming)* BEGONE, intruders, from this cursed and blighted place! Begone, lest the restless dead—
> **BEA:** Uncle Erasmus, they caught us. The flour man's here again.
> **RUFUS:** *(waving)* Hello!
> **DOLE:** —lest the restless dead ask you very politely to leave. *(He lowers his arms.)* Good evening. Erasmus Dole. Mayor, undertaker and principal ghost of Hindsight.
`[HABIT CHECK: refined (straighten, remove hat and offer a hand as Mrs. Quayle steps down out of her coffin) / rough (stay leaning on the doorframe) | -2, witnesses chr_amos, chr_absalom, chr_rufus]`
- If refined: **HESTER:** *(taking the hand, to the room)* "THIS ONE I CAN HEAR." **ABSALOM:** *(to Amos, low)* "He stood up for a lady in a coffin." **AMOS:** "He'd stand up for a lady in a *river*."

> **HESTER:** *(waving the trumpet)* WHAT'S HE SAYING? I only hear out of this side, and only people I like.
> **AMOS:** *(leaning toward the trumpet)* Hello, ma'am.
> **HESTER:** Nope.
> **ABSALOM:** *(leaning toward the trumpet)* Hello, ma'am.
> **HESTER:** *(beaming)* HELLO, DEAR.
> **AMOS:** *(betrayed)* Oh, *come on*.
> **LEMUEL:** *(whispering)* I'm Lemuel. I'm the whispers. I'm sorry about the boots. And the hands. I watched you sleep through a spyglass last week. That sounds worse than it was.
> **WAINWRIGHT:** I'm the trombone. And the preacher. The church has no roof, so it's mostly the trombone now. The Lord hears it either way.
> **AMOS:** It's flat.
> **WAINWRIGHT:** *(with great dignity)* So is the Scorch, son.

> **CASH:** Why are you haunting your own town?
> **DOLE:** Because the living keep trying to take it from us. Claim jumpers. Bandits. And now. *(He takes a folded paper from inside his coat.)* The worst of all.

**[CASH unfolds it. Two documents, pinned together. The first, yellowed, a survey plat from 1886
marking HINDSIGHT as the site for a WATER TANK & SECTION HOUSE, H.T. SCORCH BRANCH. Across the plat, in a
heavy, square, careful hand, in brown ink: "NOT THIS ONE. Route the tank two miles south. Leave the town.
— C.H. III." The second, new, crisp: NOTICE. "The previous marginal note is rescinded as sentimental.
Hindsight will be cleared for the tank. Residents will be relocated to elsewhere for their convenience.
By order, T. Harrowgate, Acting Chairman."]**

**[Camera: CASH's face. He has seen that square brown handwriting on memoranda slid under his bedroom
door for twenty-four years. He has never seen it do anything kind. The trombone stops. Nobody notices
why. Hold for three full seconds. No music.]**

> **BEA:** They're going to knock it all down for a water tank. My ma's buried out back. And my school's here. I'm the only one in it, but it's still a school.
> **LEMUEL:** *(whispering)* The old man saved us once. Seven years ago. Never came here. Just wrote on a map. Then he died, and the brother rubbed it out.
> **DOLE:** We never even got to thank him. *(beat)* I would have buried him for free. I'd have done the good box.

```choice
id: ch5_hindsight.the_ghosts
prompt: "DOLE: So. What are you, sir? Bandits? Surveyors? More ghosts?"
witnesses: [chr_rufus, chr_amos, chr_absalom]
options:
  - key: a
    label: "\"We'll help you keep it.\""
    tag: kind
    line: "CASH: Nobody's knocking anything down. Not while we're in the Scorch. You hide our two tonight, and we'll be the worst thing that ever happened to a survey crew."
    reply:
      - "DOLE: (clutching his heart) An outlaw with a conscience! I shall write a eulogy for you! In advance! It's what I do!"
      - "AMOS: (instantly) Get in line."
      - "ABSALOM: We've got a whole ballad."
      - "BEA: Can I keep the bacon?"
      - "CASH: Keep the bacon. (beat) Give back half the bacon. Dee counts."
    effects: {honor: 3, flags_set: [hindsight_allies], loyalty: {chr_rufus: 1}}
  - key: b
    label: "\"Keep to your side of the street.\""
    tag: deflect
    line: "CASH: We're not here for your town. Give back the bacon, put our two in a cellar for one night, and keep your ghosts on your side of the street."
    reply:
      - "HESTER: (to Absalom, loudly) HE'S RUDE, BUT HE'S GOT NICE BOOTS."
      - "LEMUEL: (whispering) I said that too."
      - "DOLE: One night. The cellar under the church. It floods if it rains. (beat) It hasn't rained since 1884."
    effects: {flags_set: [hindsight_neutral]}
  - key: c
    label: "Charge ghost rent."
    tag: cruel
    line: "CASH: This town's under new management. Ghost tax. Two bits a week, and the cellar's ours whenever we want it."
    reply:
      - "BEA: (quietly) That's the ghost fund."
      - "DOLE: (drawing himself up to his full stooped height) Then you're no better than the railroad, son."
      - "(CASH flinches. It is meant to sting. He is still holding the notice with his father's handwriting on it.)"
      - "RUFUS: (gently) Cash. That was a bit much."
    effects: {honor: -3, money_usd: 2, flags_set: [hindsight_taxed], loyalty: {chr_rufus: -1}}
```

---

## Part 4: The twins and the handwriting

**[Outside, on the parlour porch. The freed pair have been taken off to the church cellar by Bea, who
is explaining the rules ("No talking, no smoking, no touching the trombone"). RUFUS has gone with them
because Bea promised him a cot "with no buckets over it". AMOS and ABSALOM sit on either side of CASH on
the step. Amos is tuning. Absalom is not playing. CASH is still holding the folded notice.]**

> **ABSALOM:** You read that paper like it was a letter.
> **AMOS:** Like it was *your* letter.
> **ABSALOM:** You did a face. We know your faces. We've been writing a song about your face for two years.
> **AMOS:** It's verse eleven. The face verse.
> **ABSALOM:** It doesn't rhyme yet. *(beat)* What was the face, Cash?

```choice
id: ch5_hindsight.the_face
prompt: "ABSALOM: What was the face, Cash?"
witnesses: [chr_amos, chr_absalom]
options:
  - key: a
    label: "Blame the handwriting."
    tag: blame
    line: "CASH: That brown ink. My old schoolmaster wrote in brown ink. Gave me the strap for every blot. I see brown ink, I feel the strap."
    reply:
      - "AMOS: (nodding slowly) Brown ink."
      - "ABSALOM: (writing it on his cuff) 'He fears the brown ink, and the strap of his youth.'"
      - "AMOS: That's a good line."
      - "ABSALOM: It's a great line. (beat) Where was the school?"
      - "CASH: (standing) Back east. Small place."
    effects: {cover: 5, honor: -1}
  - key: b
    label: "Brood at the canyon."
    tag: deflect
    line: "(CASH looks out at the canyon wall a long time, hat brim down, exactly like a man on a wanted poster.) Some men leave marks on the land, boys. Some men rub 'em out."
    reply:
      - "AMOS: (after a pause, reverent) That's the face."
      - "ABSALOM: That's verse eleven."
      - "AMOS: (to Absalom) Write it down before he stops doing it."
    effects: {cover: 0}
  - key: c
    label: "\"I knew the man who wrote it.\""
    tag: half_truth
    line: "CASH: I knew the man who wrote the first one. A little. Not as well as I should've. (beat) He was all right, on paper."
    reply:
      - "AMOS: (quiet) The old railroad man? You knew him?"
      - "ABSALOM: (quieter) Knew him how?"
      - "CASH: (a long pause) ...He knew my mother."
      - "(The twins look at each other. A whole conversation happens without a word. They decide, together, not to have it.)"
      - "AMOS: (gently) Wick says he knew everybody's father."
      - "ABSALOM: Maybe Wick's right for once."
    effects: {cover: -5, honor: 1, loyalty: {chr_amos: 1, chr_absalom: 1}}
```

- **Builders:** option **c** is the funny-because-of-the-consequence option in reverse: it's a sad one,
  and it costs Cover because it is nearly the truth. If chosen, set flag `twins_heard_father` (their
  `ch5_the_long_ride` trial line becomes: "He told us. In Hindsight. He said 'he knew my mother'. We
  thought he meant *knew* her. We wrote a whole different verse.").

---

## Part 5: The haunting of Deputy Gage (only if `hindsight_allies` or `hindsight_neutral`)

**[Pre-dawn. A posse of six riders comes up the side canyon with torches. At its head, DEPUTY MARSHAL
LYMAN GAGE, holding the Marshal's ledger of counts open on his saddle horn, reading by torchlight.]**

> **GAGE:** *(to his posse)* Marshal says search every building. Marshal says the two escapees are hiding with the Grim Particulars. Marshal says *(squinting)* ...something about a gold horse. I can't read this bit, it's in her angry handwriting.

### 5. Haunt the posse (prank mini-game, non-lethal; firing a weapon fails the section)
- With the ghosts, the player has 4 minutes to drive the posse out of town using haunt stations
  (each an `[INTERACT]` prop): the floating lantern line, the voice tubes (Lemuel whispers what the player
  picks from three options), the bell-tower rope (no bell; it drops a sack of tin cans), the flour
  buckets, and the trombone (Wainwright; Amos can be sent to "make it worse", which works).
- Each successful haunt lowers posse **Nerve** (0 to 100). At 0 they flee.
- **Lemuel whisper options (player picks one each time):**
  1. "Deputy Gaaage... you've lost your plaaace..." **GAGE:** "I HAVE lost my place! How does it know?"
  2. "Count fooour... or is it fiiive..." **GAGE:** *(trembling, flipping pages)* "It's FOUR. It's four, isn't it? Marshal? MARSHAL?"
  3. "The Marshal's coming back... and she's reading the WHOOOLE list..." **POSSE RIDER:** "No. No, not the whole list. I'm out."
- **Rufus** volunteers to be a ghost in a sheet. He trips over the sheet, falls off the boarding-house
  balcony into a water trough, and comes up shrieking with the sheet still on. It is the single most
  effective haunt in the mini-game (Nerve -40). **RUFUS:** *(from the trough, cheerful)* "I'm fine! Did it work? I think it worked!"
- **On success:**
  > **GAGE:** *(galloping out, ledger flapping)* Count FIVE! Haunting a federal officer! Is that a COUNT? *(fading)* SOMEBODY TELL ME IF THAT'S A COUNT—
- **If `hindsight_taxed`:** the ghosts will not help. The player must hide the freed pair in the church
  cellar and keep the posse away alone with a short stealth section (posse searches four buildings; the
  player can lure them with thrown objects). On success, **BEA**, from her window: "You did that by
  yourself. Good. That's what it's like."

**[Dawn. The posse is gone. The freed pair come up out of the church cellar blinking. Dole, Hester and
Lemuel stand on the street in their sheets in the first light, looking like a congregation.]**

**Freed-pair line (variant):**
- **GOLDIE:** "There's a ghost mine. There's actually a ghost mine. Bea showed me. Cash, the dynamite in there is so old it's *crystallised*. I want to live here." **VIRGIL:** *(to Dole, not unkindly)* "Your ghost fund's eleven cents short. I've been counting it through the floor. I don't know how. I never know how."
- **PIP:** *(in a sheet Bea gave him)* "I'm a ghost now. I'm an outlaw ghost. Hob, look at me, I'm haunting." **HOB:** *(to Dole)* "Your church horse is lame in the off fore. I'll look at her before we go. She's got a lovely face, friend."

> **DOLE:** *(to Cash, taking off his stovepipe hat)* Whoever you are, sir. Hindsight is in your debt. And I always pay my debts. *(beat)* I'll do you the good box. When it's time. No charge.
> **CASH:** Not for a while, I hope.
> **DOLE:** Nobody ever hopes, sir. That's what keeps me in business.

**Mission complete.**

---

## Fail conditions
- Posse sees the freed pair (stealth fallback only): fail, checkpoint at Part 5.
- Firing a weapon during the haunting mini-game: fail. **DOLE:** "Sir! Ghosts do not *shoot*! We have *standards*!"
- Hurting any Hindsight resident: fail.

## Optional and ambient lines
- **HESTER** *(to Absalom, at random)*: "YOU'RE A LOVELY BOY. YOUR BROTHER IS FLAT."
- **WAINWRIGHT** *(sermon, to an empty roofless church)*: "And the Lord said, let there be a roof. And there wasn't. And the Lord said, fair enough."
- **BEA** *(to Cash)*: "Why do you stand up every time my aunt comes in?" **CASH:** "Cramp." **BEA:** "You have a lot of cramps." (Tiny slip -2 only if a twin is in earshot.)
- **LEMUEL** *(whisper, from a voice tube, if the player wanders)*: "Your horse is looking for youuu... she's very shiiiny..."
- **RUFUS** *(on the walk back)*: "Best night I've had in ages. Haunted twice, floured four times, sheeted, trough. And I made friends with a ghost. Well. With a mayor. Same thing, out here."
- **Gravestone (Hindsight bone orchard, new):** HERE LIES THE FIRST MAYOR OF HINDSIGHT. HE SAID THE RAILROAD WOULD NEVER COME. HE WAS RIGHT FOR SEVEN YEARS.

## Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Answer the whisper (flour) | +1 | |
| Habit Check: Hester's hand (twins, Rufus) | -2 | |
| The ghosts: help / neutral / tax | 0 | +3 / 0 / -3 |
| The face: blame / brood / half-truth | +5 / 0 / -5 | -1 / 0 / +1 |
| "Cramp" to Bea (twin in earshot) | -2 | |

## Rewards
- Hindsight safehouse (if not taxed): fast travel point; entering Hindsight while wanted in the Scorch
  clears one wanted level after 60 s (the ghosts mislead the posse). If taxed: fast travel only, and $2.
- Collectible: **the 1886 survey plat** with Cornelius III's marginal note (Cash keeps it; inventory item
  `hindsight_plat`, a Cover item: Disaster -20 if found in his things by a gang member before the reveal,
  because it's his father's handwriting and he has kept it).
- Flags: `hindsight_allies` / `hindsight_neutral` / `hindsight_taxed`, `twins_heard_father` (option c).

## Notes for builders
- **Freed pair variants:** only four lines change with `cave_saved`; everything else is shared. Keep
  both freed members in the church cellar during Part 5 (no AI pathing needed).
- **Trombone sound cue:** 3D positional audio from the church; Absalom's wrong pointer is a deliberate
  30-degree offset. Following Absalom twice triggers the swinging REPENT/CLOSED sign trap.
- **Haunt stations:** reuse the distraction-throw system; Nerve is a group morale value on the posse.
- **The plat** pays off later if any Chapter 6 or 7 writer wants it: Cash can give it to Winifred as
  evidence of his father's intent, or keep it. It is not required by any outlined mission.
- **Cornelius III** is never seen; only his handwriting. Thaddeus's notice uses his canon phrase
  "relocated to elsewhere". Hindsight is a new world location (see `plot-additions/ch5.md`).
