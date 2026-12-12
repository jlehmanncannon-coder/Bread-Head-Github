# ch3_the_bear_facts: The Bear Facts

| Field | Value |
|---|---|
| Chapter | 3, mission 9 of 15 (expanded order) |
| Giver | Miss Opaline Fairbanks (dime novelist) |
| Start | Mrs. Crimmins's Boarding House, Splinter |
| Prerequisites | `ch3_the_walkout` (expanded order; in the original order, `ch3_corny_on_watch`) |
| Unlocks | `ch3_places_everyone` (with `ch3_inside_woman` complete); **hunting, tracking and skinning** in free roam; Opaline's serial as a purchasable collectible |
| Gang on the job | Pip (insists) |
| Teaches | **hunting intro**: reading tracks, sign and wind; the hunting rifle and clean-kill zones; calling; skinning and the pelt quality grades; then a **comedy chase** |
| Length | 20 to 30 minutes |
| Reason to exist | Teaches the hunting system on the game's biggest, quietest stage (the old growth), and gives Pip and Cash an afternoon alone together before the heist, which pays off Pip's arc later. |
| Best laugh | **BARTY** (in the bear suit): "I am not Agent Finch. I am a local bear. Grr. Please come with me." |

## Locations
- **Mrs. Crimmins's Boarding House, Splinter:** a two-storey clapboard house by the depot with a sign:
  "ROOMS. NO LOGGERS. NO BOOTS. NO EXCEPTIONS. (LOGGERS WITH NO BOOTS, ASK.)" The parlour has a piano
  nobody tunes and Opaline's typewriter on a lace runner.
- **The Cathedral Grove:** 4 km north-west of Splinter, a stand of old-growth fir and cedar where the
  trunks are 4 m across and the light comes down in shafts. Huckleberry thickets, a creek, a burnt-out
  snag the size of a house. Bear country.

---

## Part 1: The commission

**[Mrs. Crimmins's parlour. OPALINE FAIRBANKS, in a travelling dress and a hat with a whole pheasant's
opinion on it, sits at her typewriter. Behind her, pinned to the wallpaper, the painted cover for the
next instalment of *Cash Calloway, Terror of the Rails*: a square-jawed giant in a fringed jacket
wrestling a grizzly on the roof of a burning train. He does not look like Cash. He looks like a
cupboard. PIP stands in front of it with his mouth open.]**

> **OPALINE:** Mr. Calloway! You came! Sit, sit. Mind the cat, she's on the chair. She *is* the chair cushion; we've reached an arrangement.
> **CASH:** You sent Pip a dollar to bring me.
> **OPALINE:** And he brought you! Free enterprise. *(gesturing at the cover)* Instalment Nine: *The Bear Facts.* You wrestle a bear on a moving train.
> **CASH:** No.
> **OPALINE:** On a *burning* moving train.
> **CASH:** No.
> **PIP:** *(still staring at the cover)* Is that you, Cash?
> **CASH:** No.
> **OPALINE:** It's *artistic* you. My readers can't have the real you, darling, you're far too thin. You look like a man who was raised on soup with a spoon held out the right way. *(beat)* Have you ever wrestled a bear?
> **CASH:** I've met men who have.
> **OPALINE:** Were they all right?
> **CASH:** One was. The other was the bear's.

**[OPALINE types this down at astonishing speed. MRS. CRIMMINS comes in with a tea tray, sets it down,
looks at CASH's boots, looks at the sign she can see through the doorway, and leaves without a word.]**

> **OPALINE:** I've hired a bear.
> **CASH:** You've what?
> **OPALINE:** From Rendle's Educational Menagerie. They're at the depot. Mr. Rendle assured me it is "a bear of good character, used to the public, and almost entirely tame". The artist sketches tomorrow at noon. You wrestle, he sketches, I sell eleven thousand copies. *(beat)* Unless you'd like to give me something *better*.

**[She leans forward, pencil poised, eyes shining.]**

> **OPALINE:** My readers want to know, Mr. Calloway. Every great outlaw has a tragic secret. What's yours?

```choice
id: ch3_the_bear_facts.tragic_secret
prompt: "OPALINE: Every great outlaw has a tragic secret. What's yours?"
witnesses: [chr_pip]
options:
  - key: a
    label: "Consumption."
    line: "CASH: (a soft, grave cough into his fist) I don't like to talk about it."
    reply:
      - "OPALINE: (typing furiously) Coughs... into... fist... (beat) Oh, that's marvellous. Readers adore a cough."
      - "PIP: (alarmed) Cash, are you DYING?"
      - "CASH: (to Pip, low) No. It's for the book."
      - "PIP: (relieved, then immediately coughing into his fist, gravely, for the rest of the mission)"
    effects: {cover: 0, flags_set: [serial_secret_consumption]}
  - key: b
    label: "Gambling."
    tag: half_truth
    line: "CASH: I gambled away a fortune."
    reply:
      - "OPALINE: How much?"
      - "CASH: (before he can stop himself, quietly) All of it."
      - "OPALINE: (pencil stopped) ...All of what, Mr. Calloway?"
      - "PIP: He lost a nickel to Virgil once. Thought it was a dime. It was really sad."
      - "OPALINE: (typing, slightly disappointed) ...lost... a... nickel."
    effects: {cover: -2, flags_set: [serial_secret_gambling]}
  - key: c
    label: "A lost love."
    line: "CASH: There was a girl. We were promised young. She bit me."
    reply:
      - "OPALINE: (hand on heart) She BIT you?"
      - "CASH: I was six."
      - "OPALINE: (typing) Childhood sweethearts... torn apart... by... teeth."
      - "PIP: (fascinated) Who bit you? Was it Lettie?"
      - "CASH: It wasn't Lettie."
      - "PIP: (darkly) It sounds like Lettie."
    effects: {cover: -2, flags_set: [serial_secret_lost_love]}
  - key: d
    label: "Gout."
    tag: rough
    line: "CASH: Gout."
    reply:
      - "OPALINE: (pencil hovering) ...Gout."
      - "CASH: Left foot. Since I was twenty."
      - "OPALINE: That's a rich man's disease, Mr. Calloway. Port and pheasant. Where would an outlaw get gout?"
      - "CASH: (grimly) Hard living."
      - "OPALINE: (a slow, delighted gasp) A PRUSSIAN prince. Fallen from grace. Living rough. With gout. (typing so fast the bell rings twice) Oh, they'll eat it with a spoon."
    effects: {cover: 0, flags_set: [serial_secret_gout, serial_prussian_prince]}
```

- Whatever is chosen, Opaline's later instalments (collectibles, sold at general stores from Chapter 4)
  print it. `serial_prussian_prince` is the **decoy**: if the player buys Instalment Nine and leaves it in
  camp (or any gang member buys it, systems chance), Pratt reads it aloud and Cover gains **+5** ("A
  *Prussian*. It explains the posture. Hm. It explains *nothing else*."). With any other secret,
  Instalment Nine is still a +5 decoy only if Cash's answer was **Gout** or **Consumption**; the other two
  are too close to the truth and give no bonus.

> **CASH:** I'm not wrestling your bear.
> **OPALINE:** *(not looking up)* Then bring me a real one. A pelt, a claw, a tooth. Something my artist can draw from so it doesn't look like a hat. I'll cancel Mr. Rendle and pay you ten dollars.
> **PIP:** *(instantly)* We'll do it.
> **CASH:** Pip.
> **PIP:** Ten DOLLARS, Cash. That's more than you've ever had. That's more than you've ever *understood*.

---

## Part 2: The Cathedral Grove

### 1. Ride out with Pip
- 4 km ride. Pip on his pony, **Dumpling** (a Shetland cross with a bad attitude toward stumps).
  Ambient:
  > **PIP:** Cash, have you ever been hunting?
  > **CASH:** Yes.
  > **PIP:** Like, really hunting? Not robbing?
  > **CASH:** *(remembering a grouse moor, a line of beaters, a man in tweed handing him a loaded gun on a silver salver)* ...Not really, no.

### 2. Reading sign (tracking tutorial)
- At the grove edge, **Birgit Haugland**, a trapper who runs a line of marten sets through the grove,
  sits on a log mending a snowshoe in August, because she likes to be ready.
  > **BIRGIT:** You hunt bear?
  > **CASH:** We're looking for one.
  > **BIRGIT:** Then you hunt bear. *(She looks at Cash's rifle, then at the way he's holding it, crooked over his arm, stock forward, the way a man holds a gun he expects someone else to load.)* You hold that like somebody carries it for you.
  > **CASH:** *(adjusting it, rough)* Nobody carries anything for me.
  > **BIRGIT:** No. Not now. *(She points with the snowshoe.)* Creek. Huckleberries. Claw on the cedars. Wind's off the water at four o'clock. Stay downwind. Don't run. If it stands up, it's curious. If it drops down, *you* get curious about trees.
- Tutorial beats, with Pip narrating eagerly and Cash being quietly, specifically ignorant:
  1. **Tracks** (`[INSPECT]`): a black bear's print in creek mud. Pip: "It's got toes like a person!"
     Cash: "It's got toes like a *large* person."
  2. **Scat** (`[INSPECT]`): full of huckleberry seeds. Cash: "What is it?" Pip, delighted: "It's POOP,
     Cash." Cash: "...Ah." *(He has genuinely never been told.)*
  3. **Claw marks** on a cedar, 2 m up. Pip measures himself against them, goes quiet, and stands a bit
     closer to Cash.
  4. **Wind**: the wind indicator (systems; drifting dandelion fluff in the HUD corner). Pip licks a
     finger and holds it up. Cash copies him and then looks at his own finger like it has done
     something vulgar.
- `[HABIT CHECK: refined (Cash stops at the edge of the creek and waits, rifle out, for someone to come and take it from him while he crosses) / rough (cross the creek holding his own rifle) | -2, witness chr_pip]`
  If refined: **PIP:** "Who are you waiting for?" **CASH:** "...The creek to slow down." **PIP:** *(waiting
  with him, seriously)* "Does it slow down?"

### 3. The stalk
- Follow sign for ~800 m through the grove. Systems: sound and scent; crouch-walk slows Cash and keeps
  noise low; a deer, a grouse and a porcupine can be flushed (practice targets; optional).
- Optional practice: **Pip asks to take a shot at a grouse.** Cash can coach him (`[COACH]`) and Pip
  hits it, or not coach him and Pip misses and laughs. If coached:
  > **CASH:** *(automatically, in Fontcourt's voice without meaning to)* Breathe out. A gentleman fires on the exhale.
  > **PIP:** *(firing; hitting; astonished)* ...A *gentleman*?
  > **CASH:** A *gunman*. I said gunman.
  > **PIP:** *(very happy, writing it on the inside of his hat brim with a pencil stub)* "A gentleman fires on the exhale."

  (No Cover cost; Pip is the only witness and he's taking notes for later. **Flag:** `pip_exhale`. Pip uses
  the line at camp in `ch3_places_everyone` in front of everyone.)

### 4. The bear
**[A clearing at the burnt snag. A black bear, big, glossy with summer, sits in a huckleberry thicket
stripping berries with her lips like a woman eating grapes at a garden party. Thirty metres. She hasn't
seen them. Behind her, in the thicket, a small shape moves: a cub.]**

> **PIP:** *(whispering, thrilled and frightened)* Cash. Cash, that's a bear.
> **CASH:** *(whispering)* It is.
> **PIP:** There's a little one.

```choice
id: ch3_the_bear_facts.the_bear
prompt: "PIP: (whispering) There's a little one."
witnesses: [chr_pip]
timer_s: 8
default: c
options:
  - key: a
    label: "Take the shot."
    tag: rough
    line: "(CASH raises the rifle. Settles. The bear stands, curious, sniffing. Time slows (FOCUS prompt, optional). He fires.)"
    reply:
      - "(Clean kill if the player hits the heart-lung zone; systems grade the pelt. The cub crashes away into the thicket.)"
      - "PIP: (very quiet, a long time) ...Is the little one going to be all right?"
      - "CASH: (lowering the rifle) It's nearly grown. It'll be all right."
      - "PIP: (nodding; not looking at him) Okay."
    effects: {honor: -5, flags_set: [bear_killed]}
  - key: b
    label: "Let her go. Take what she left."
    tag: kind
    line: "CASH: (lowering the rifle; whispering) Not today. Look at the cedar behind her."
    reply:
      - "(On the snag, at head height for a standing bear: a long tuft of glossy black fur snagged in the bark, and in the dirt beneath, a shed claw sheath.)"
      - "PIP: (in awe) She left us a present."
      - "CASH: She left us ten dollars. Get it quietly."
      - "(Pip creeps forward, takes the fur and the claw sheath, creeps back, and is too happy to speak.)"
    effects: {honor: 5, flags_set: [bear_spared]}
  - key: c
    label: "[Wait.]"
    line: "(CASH waits. The bear stands up. She looks at them. They look at her. She drops down, deliberately, and starts toward them at an amble.)"
    reply:
      - "PIP: (very small) Cash, she got curious."
      - "CASH: (backing up, slowly, putting Pip behind him) Then we get curious about trees."
      - "(Scripted retreat: back up slowly, don't run. If the player runs, the bear bluff-charges and stops; if not, she huffs and returns to the berries. Either way, Pip finds the snagged fur on a cedar during the retreat.)"
    effects: {flags_set: [bear_spared]}
```

### 5. Skinning (tutorial; only if `bear_killed`)
- `[SKIN]` (hold): a fade-to-black cut with sound only; pelt grade shown (Poor / Good / Perfect by shot
  placement). No gore on screen, per bible. Cash has never done this; a gillie always did it.
  > **CASH:** *(standing over it, knife in hand, not moving)* Pip.
  > **PIP:** Yeah?
  > **CASH:** How does one... begin.
  > **PIP:** *(gently, taking the knife; he's done rabbits for Dee for years)* I'll do it. Hob showed me. You hold the bear.
  > **CASH:** *(holding a paw, out of his depth)* What do I do?
  > **PIP:** Just be with it.
- The pelt goes on Biscuit; she does not approve (horse fear reaction, short).

---

## Part 3: The other bear

### 6. Something in the ferns
**[The walk out of the grove. Late light. PIP is carrying the prize (pelt, or fur and claw) and
chattering. Behind them, something large crashes through the undergrowth. They turn. A BEAR stands up
on its hind legs in the bracken twenty metres away. It is brown. It is two metres tall. Its head is
slightly too big and turns a fraction after its body does. It has visible buttons.]**

> **BEAR:** Grr.
> **PIP:** *(raising his rifle)* CASH, BEAR!
> **CASH:** *(catching the barrel and pushing it down)* Pip, wait.
> **BEAR:** *(stepping forward, raising its paws, which are mittens)* Grr. *(beat; a muffled, earnest young man's voice)* I am not Agent Finch. I am a local bear. Grr. Please come with me.

**[AGENT BARTHOLOMEW "BARTY" FINCH, in the bear suit from Rendle's Educational Menagerie, takes one more
step and gets his foot caught in a huckleberry bush.]**

> **PIP:** *(slowly)* ...Cash, that bear's talking.
> **CASH:** It's not a bear.
> **PIP:** It says it's a bear.
> **BARTY:** I'm a bear, young man. A local one. Go home to your camp, please; this is between the bear and the... other gentleman.

**[By Plunkett rule two, Barty will never name Cash in front of a gang member. He is visibly struggling
with this.]**

> **BARTY:** Mr. H— *(tiny pause)* —Hello. Mr. Hello. A bear's word for a friend. Grr.

### 7. The chase (comedy chase)
- Barty pursues. He is slow in the suit but has a **lasso** (from Mabel's spares) and is surprisingly
  good with it. The player flees through the grove with Pip, or turns and deals with him.
- **Rules:** Barty must not be shot. Pip will try. Each time Pip raises his rifle (scripted, 3 times), the
  player must `[STOP PIP]` within 2 s (push the barrel down) or the mission fails ("You shot a man in a
  bear suit. Opaline put it on the cover anyway."). Shooting the lasso rope out of Barty's mittens is
  allowed and encouraged.
- **Barty barks:**
  - "Grr! Please slow down, sir, the head doesn't have very good eyeholes!"
  - "I've been a bear since breakfast, sir. Mr. Rendle said it was a very respectable bear."
  - "Please don't tell Agent Tuttle I lost my lasso. Grr."
  - *(stuck on a log)* "This is how real bears feel, I expect. Very misunderstood."
  - *(if the player hides)* "I can smell you, sir! No I can't. The suit smells of the last bear."
- **Pip barks:**
  - "Why's he POLITE? Bears aren't POLITE!"
  - "Is it a Plunkett? Is it a Plunkett BEAR?"
  - "Can I lasso HIM? Can I? Cash, can I?"
- **End:** Barty is lassoed by Pip (if the player tosses Pip their rope at the prompt), or trips into the
  creek and the head comes off (default). Either way: a flash of magnesium. Out of the ferns steps
  **Mr. Ambrose Tilley**, the photographer, under his black cloth, with Opaline beside him.
  > **TILLEY:** HOLD STILL! Hold very still! Hold still for forty seconds while you're wrestling the bear!
  > **OPALINE:** *(clutching her notebook)* He's DOING it! He's wrestling the bear!
  > **CASH:** *(on top of a soaked Barty, holding the bear's head)* It's not a bear!
  > **OPALINE:** It's a bear in my *book*.

```choice
id: ch3_the_bear_facts.barty
prompt: "BARTY: (soaked, headless, in the creek) I'm still a bear, sir. Technically. From the neck down."
witnesses: [chr_pip]
options:
  - key: a
    label: "Help him up."
    tag: kind
    line: "CASH: (offering a hand) Up you get, bear."
    reply:
      - "BARTY: (taking it; damp, grateful) Thank you, sir. (lowering his voice so Pip can't hear) Your invitation's in my left paw. It's a bit wet."
      - "(He presses a soggy engraved card into Cash's hand. It reads, in running ink: 'You are cordially invited. You are, in fact, surrounded. (By the forest. We had very few agents available today.)')"
      - "PIP: What'd the bear give you?"
      - "CASH: (pocketing it) His card."
      - "PIP: (awed) Bears have CARDS?"
    effects: {honor: 2, flags_set: [barty_helped]}
  - key: b
    label: "Take the head."
    tag: rough
    line: "CASH: (tucking the bear head under his arm) I'll be keeping this."
    reply:
      - "BARTY: (appalled) That's agency property, sir! It's on loan from Mr. Rendle!"
      - "CASH: Tell Mr. Rendle a bear took it."
      - "PIP: (delighted) Now WE'VE got a bear!"
      - "(The bear head becomes a camp decoration. It sits on the Spar next to Corny's chair. Corny, every time he sees it: 'Evening, Agent Finch.' Nobody knows why.)"
    effects: {honor: -2, flags_set: [bear_head_trophy]}
  - key: c
    label: "Give Opaline her picture."
    line: "CASH: (to Tilley, sighing, putting Barty in a headlock for the camera) Forty seconds."
    reply:
      - "TILLEY: (under the cloth) Marvellous! Chin up, sir. You've a natural sitting face. Have you ever sat for a portrait?"
      - "CASH: (through his teeth) Hold. Still."
      - "BARTY: (muffled, under Cash's arm, happy to help) Grr."
      - "OPALINE: (weeping with joy) Eleven thousand copies. TWELVE."
    effects: {money_usd: 10, flags_set: [bear_photo]}
```

### 8. Back to Splinter
- Deliver the prize (pelt / fur and claw / photograph) to Opaline at Mrs. Crimmins's. She pays $10
  (and $10 more if `bear_photo`; she's already paid, she pays again, she's very happy). Pip gets $1 of it.
  Cash gives Pip the rest without counting it (**Cover tiny slip -2** only if Virgil is told at camp: "He
  gave a boy *nine dollars*? Without *counting*?").
- **MRS. CRIMMINS** (on the porch, seeing the bear head or the pelt): "No loggers. No boots. *(beat)* No
  bears. I'm putting it on the sign."

**Mission complete.**

---

## Fail conditions
| Trigger | Result |
|---|---|
| Barty is shot (by Cash or by Pip because Cash didn't stop him) | Fail: "You shot a man in a bear suit. Opaline put it on the cover anyway." Restart at Objective 7. |
| Pip is mauled (only possible if the player runs at the real bear with Pip in the open, three bluff charges ignored) | Fail: "Pip was knocked flat by a bear. He's fine. He'll never stop talking about it. Neither will Dee." Restart at Objective 4. |
| Cash downed by the real bear | Standard. Restart at Objective 4. |

## Optional and ambient lines
- **BIRGIT** (if visited after the mission): "Saw your bear. The real one. She's fine. Saw your other
  bear. He's in my lean-to, drying off. He says he's a local. He's not a local."
- **MRS. CRIMMINS** (any time): "You're the one in the book. You're thinner." / "Wipe your feet. Both of them.
  The one with the gout as well."
- **OPALINE** (if revisited): "Instalment Ten: you duel a Prussian count on a glacier. Do you know any
  Prussian counts? Would you introduce me?"
- **PIP** (camp, night): "*(to Hob)* A gentleman fires on the exhale. *(Hob looks at him.)* A *gunman*.
  Cash said gunman."
- **TOBIAH RENDLE** (Rendle's Educational Menagerie wagon at Splinter depot, if visited): "Bear's on loan
  to a gentleman from an agency. Very respectable bear. Mostly the gentleman. Educational for everybody."

## Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Tragic secret: consumption / gambling / lost love / gout | 0 / -2 / -2 / 0 | |
| Instalment Nine read in camp (Gout or Consumption; Prussian theory) | +5 (decoy) | |
| Waiting at the creek (Habit Check refined) | -2 | |
| Bear: shoot / spare / wait | | -5 / +5 / 0 |
| Barty: help / take head / photo | | +2 / -2 / 0 |
| Gave Pip the whole fee (only if Virgil learns) | -2 | |

## Rewards
- Hunting, tracking and skinning unlocked in free roam; Birgit's trapline becomes a trader (pelts, bait).
- $10 to $20 from Opaline.
- Collectibles: Tilley's photograph *"Outlaw Wrestling Bear, Cathedral Grove"* (if `bear_photo`; a camp
  wall item; Cover-neutral because nobody can tell what's going on in it); *Cash Calloway, Terror of the
  Rails, Instalment Nine* (buyable later); Barty's soggy invitation (if `barty_helped`).
- If `bear_head_trophy`: camp decoration, the bear head on the Spar.

## Notes for builders
- Bear AI here is the standard black-bear profile with a scripted curiosity beat; Barty uses the agent
  capture AI in a slow-moving shell (walk 1.2 m/s, run 2.5 m/s, lasso range 8 m, recovery 3 s after each
  throw). He must be easy to outpace and easy to lasso.
- The "Stop Pip" interaction is a short context prompt that appears whenever Pip's rifle comes up; Pip's
  barks warn the player 1 s earlier.
- Pip's pony **Dumpling** is a new named horse (Shetland cross, 1.1 m at the withers). Hob will give her a
  middle name at camp ("Dumpling Margaret").
- Keep the real bear beautiful and calm in the clearing. The scene is quiet until the fake bear arrives.
