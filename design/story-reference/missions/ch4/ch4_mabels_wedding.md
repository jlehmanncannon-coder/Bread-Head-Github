# ch4_mabels_wedding: A Winter Wedding

| Field | Value |
|---|---|
| Chapter | 4 ("The Deep Dark"), outlined mission 5 of 8; mission 10 of 14 in the revised order |
| Giver | an invitation (not engraved, for once: a hand-lettered wedding invitation from a Pickaxe couple) |
| Start | Frostbite Ridge camp (morning); Pickaxe chapel (afternoon); the Pickaxe Miners' Hall (evening reception) |
| Prerequisites | `ch4_dividend_day` (revised order; the invitation is found pinned to the mill door at the end of it) |
| Unlocks | `ch4_roped_in` (Mabel is in Pickaxe returning a cake during it) |
| Teaches | **dance minigame** (rhythm prompts plus steering your partner), **social stealth** through a crowded party (blend, carry a tray, hide behind ice sculptures), **agency evasion** indoors |
| Length | 20 to 30 minutes |
| Reason to exist | The agency's most elaborate trap so far is also the nicest thing anyone has done for two strangers. The gang gets the best night of the chapter, right before the worst one. |
| Best laugh | Mabel: "Tonight's theme is Winter Wonderland, and you are the wonder, Mr. Harrowgate." |

**Gang present:** everyone who can walk. The Captain, Lettie, Pratt, Hob, Dee, Pip, Virgil, Goldie, the
twins, Nell, Corny, Hen, Wick. Deacon (bad leg) and Rufus (broken leg) come on a sled pulled by Hob.

---

## Opening

**[Frostbite Ridge, morning. PIP runs across the mill yard waving an envelope he has just pulled off the
mill door, where somebody pinned it in the night.]**

> **PIP:** WE'RE INVITED! We're invited to a *wedding*!
> **CAPTAIN:** Who's marrying?
> **PIP:** *(reading)* "Freya Brunvoll and Silas Pennock request the pleasure of the company of the Gentlemen and Ladies at Frostbite Ridge." *(beat)* That's us! We're the Gentlemen and Ladies!
> **DEE:** Who are they?
> **PIP:** She runs the hoist at the Glory Hole. He blows things up.
> **GOLDIE:** *(from the powder tent, instantly)* I'll go.

**[The invitation is hand-lettered by someone who pressed hard. Inside it is a second card, smaller,
printed, on thick cream stock: RECEPTION TO FOLLOW AT THE MINERS' HALL. BUFFET. BAND. DANCING. THEME:
WINTER WONDERLAND.]**

> **CASH:** *(very still, holding the second card)* "Theme."
> **LETTIE:** What's wrong with a theme?
> **CASH:** Miners don't have themes.
> **CAPTAIN:** *(taking the invitation; with real warmth, which is rare)* Children. Whoever they are, they've invited a gang of train robbers to their wedding, in the snow, with a buffet. *(beat)* That's not a Step. That's a *kindness*. Wash your faces. Steps resume Monday.
> **GANG:** *(genuinely)* Steps resume Monday!

- **If `hen_in_the_know`:** **HEN** *(passing Cash, low)*: "The fella who delivered that was riding around the flowers." **CASH:** "Bowler?" **HEN:** "Bowler."

---

## Objectives

### 1. Get presentable
- Camp beat: the gang washes and dresses up as best it can. The player chooses Cash's outfit from his
  wardrobe. **Cover trap:** any formal piece (the evening dress from a Plunketting, the Very Good Socks)
  is flagged. Gang reactions to his choice:
  - Best rough outfit: **LETTIE:** "You clean up. Not too much. Just right." (Cover +1)
  - Evening dress: **PRATT:** "You own a *tailcoat*?" **CASH:** "Funeral." **PRATT:** "Whose?" **CASH:** "...The tailcoat's." (Cover -10, standard Big Slip)
- `[HABIT CHECK: refined (tie Pip's cravat for him in a perfect four-in-hand, without looking) / rough (tie it in a knot like a bootlace) | -2, witness chr_pip, chr_dee]`
  > If refined: **PIP:** *(looking at himself in a tin mirror, awed)* I look like a *duke*. **DEE:** *(watching Cash, saying nothing; stirring)* Hm.

### 2. The chapel
**[The Pickaxe chapel: a timber church on stilts over the gulch. Inside it is impossible. Every pew is
wound with white ribbon and pine. Two hundred candles. Ice sculptures of swans line the aisle, sweating
gently. A brass band of miners in borrowed collars. A banner over the altar: WINTER WONDERLAND.]**

**[At the door, an USHER: tall, thin, melancholy, a fountain pen behind his ear, a white carnation. It is
SENIOR AGENT HORACE WREN.]**

> **WREN:** Good afternoon. Bride or groom, sir?
> **CASH:** *(very quietly)* ...Neither.
> **WREN:** *(gravely, making a note)* Do give my regards to Neither. *(gesturing)* Fourth pew, on the aisle. We've kept it for you. It's close to the door. We thought you'd prefer it.

**[The gang files in behind. LETTIE, passing Wren, looks at him a moment.]**

> **LETTIE:** *(to Cash, sitting)* That usher looks like an undertaker who lost a bet.
> **CASH:** They all do, at weddings.

- **The ceremony** (cutscene, mostly straight). REVEREND SILVANUS LUMLEY, a mild man, very nervous about
  how many candles there are. The organ (a harmonium) plays. Everyone stands for the bride.
- `[HABIT CHECK: refined (stand when the bride enters) / rough (stay sitting) | special: the whole chapel stands, so refined is correct and costs nothing; rough costs -2, witness chr_dee: "Get UP, Cash."]`
  - Writers' note: the one time in the game his habit is exactly what everyone else does. Then: when the
    chapel sits, a second check fires: `[HABIT CHECK: refined (remain standing until the bride is seated, then sit) / rough (sit with everyone) | -2, witnesses: gang]`. If refined, he is the last man standing in the chapel for a full two seconds. **PRATT** *(whisper)*: "Professors stand longer. It's a seniority thing."
- **FREYA BRUNVOLL** walks up the aisle: broad, red-cheeked, in a dress clearly made last week by
  someone with real skill and no sleep. **SILAS PENNOCK** waits at the altar: skinny, eyebrowless (he blows
  things up), trembling.

> **LUMLEY:** Do you, Silas, take Freya—
> **SILAS:** *(immediately)* Yes.
> **LUMLEY:** I haven't finished.
> **SILAS:** Still yes.

> **LUMLEY:** And do you, Freya—
> **FREYA:** I do. *(beat)* I'll be honest, Reverend, I don't know who paid for the swans.

**[Laughter in the chapel. Then the vows, simple and real. Freya says she'll run the hoist slow when he's in
the cage. Silas says he'll always count the fuses twice. It's sweet and nobody is joking. The CAPTAIN, in
the third pew, takes off her hat and holds it in both hands. DEACON reaches over and pats her arm.]**

> **LUMLEY:** I now pronounce you man and wife.

**[Two rows back, someone large, in lavender silk, with a hat the size of a cartwheel, sobs magnificently
into a handkerchief. CASH turns to look. It is AGENT MABEL TUTTLE. She waves at him with the
handkerchief.]**

### 3. The reception
**[The Pickaxe Miners' Hall. Transformed. Paper snowflakes, ice sculptures (swans, a locomotive, a stag),
a buffet the length of the room, punch in a bowl carved from a block of ice, and at the head table, a
six-tier white cake. The band. The whole town. Everyone delighted. Somewhere in the crowd, dove-grey
waistcoats under borrowed miners' jackets.]**

- **Free roam in the hall (2 to 4 minutes)** before the first dance. The gang having the time of their
  lives. Ambient vignettes (each plays when the player approaches):
  - **DEE** at the buffet, tasting things with a professional face: "Terrine. Proper terrine. Somebody's had a *chef* in." *(beat; to herself)* "Hotel chef. Grand Terminus. I'd know that aspic anywhere." *(She looks across the room at Cash. She keeps eating.)*
  - **GOLDIE** with Silas, the groom: "How many sticks do you use on a hard face?" **SILAS:** "Three." **GOLDIE:** "Coward." **SILAS:** *(delighted)* "I know!"
  - **AMOS and ABSALOM** have joined the brass band, uninvited, and are losing a war with a tuba.
  - **HOB** dances with Freya's grandmother, SIGNE, very slowly, with enormous gentleness. "You've got a lovely gait, friend."
  - **PIP** watching the dancers, copying them, then copying Cash.
  - **VIRGIL** at the gift table, estimating the value of the gifts. "Somebody gave them a *silver* gravy boat. Miners. A silver gravy boat. Who's paying for this?"
  - **WICK:** "I was at a wedding like this in fifty-one. The bride was a bear. Long story. Good bear."
  - **CORNY**, asleep at the end of a bench with a plate of terrine, a dove-grey waistcoat across the room
    nodding to him very slightly, professionally. Corny does not nod back.
- **Talk to the couple:**
  > **FREYA:** You're the gang from the ridge! Thank you for coming. *(beat; puzzled)* We didn't plan any of this. A lady came to the hoist house a month ago and asked did we want to get married. We said we couldn't afford it. She said that wasn't the question.
  > **SILAS:** She did *everything*. She did a seating chart. We've never sat in a chart.
  > **FREYA:** She said only one thing. The groom's aunt has the first dance.
  > **SILAS:** I don't have an aunt.
  > **FREYA:** She said, *(imitating)* "You do now, dear, I'm paying."

### 4. The first dance
**[The bandmaster, GUSTAV AHLBERG, taps his baton on a tuba. The hall quiets.]**

> **AHLBERG:** By request of the groom's aunt! The aunt's dance! *(beat; reading a card, frowning)* To be danced with... "the tall gentleman in the fourth pew".

**[Every head turns to CASH. MABEL TUTTLE sails across the floor like a lavender ship, arms open.]**

> **MABEL:** *(radiant, loud enough for the room)* Nephew-in-law-in-spirit! *(lower, warmly, for him alone)* Tonight's theme is Winter Wonderland, Mr. Harrowgate, and *you* are the wonder.
> **CASH:** *(low)* Agent Tuttle.
> **MABEL:** *(beaming, low)* Auntie Mabel, tonight. There's a sleigh at the side door with hot bricks and a fur rug and a gentleman named Pomfrey. One dance, dear, then we waltz you out. The gang won't notice a thing. They've got *terrine*.

```choice
id: ch4_mabels_wedding.first_dance
prompt: "MABEL: One dance, dear. (The whole hall is watching. So is the gang.)"
witnesses: [chr_captain, chr_lettie, chr_pratt, chr_dee, chr_pip, chr_virgil, chr_hen]
timer_s: 8
default: a
options:
  - key: a
    label: "Dance. Well."
    tag: refined
    line: "(CASH bows from the waist, offers his hand, and takes Mabel into a waltz hold so correct that the bandmaster straightens his own collar.)"
    reply:
      - "MABEL: (melting) Oh, the FRAME on you. Somebody paid a Viennese man good money for this."
      - "CASH: (through his teeth) Count of three, then I'm leaving."
      - "MABEL: (twirling him toward the side door) Count of three, then you're LEAVING, yes, dear, that's the plan!"
    effects: {flags_set: [dance_well]}
    goto: dance_rounds
  - key: b
    label: "Dance terribly. On purpose."
    tag: rough
    line: "(CASH takes Mabel's hand and begins to dance like a man trying to put out a fire in his own boots.)"
    reply:
      - "MABEL: (stepped on; delighted and furious at once) You're doing that on PURPOSE."
      - "CASH: (stamping) This is how we dance on the ridge."
      - "MABEL: (sotto voce) You learned the quadrille at FIVE, Mr. Harrowgate. I've seen the PROGRAMME."
      - "PIP: (from the crowd, thrilled, already copying the stamping) That's how outlaws dance!"
    effects: {flags_set: [dance_badly]}
    goto: dance_rounds
  - key: c
    label: "Bolt before the music."
    tag: rough
    line: "CASH: (stepping back with a small, precise bow) Ma'am. I'm needed at the punch. Desperately."
    reply:
      - "MABEL: (not even slightly disappointed; turning to the hall, clapping) Oh, he's running! LOVELY! Running is so good for the complexion before a fitting!"
      - "(Six dove-grey waistcoats in the crowd turn toward Cash. Six lassos appear from under six borrowed jackets.)"
      - "MABEL: (sweetly) Positions, everyone! Remember: the gentleman, not the cake."
    effects: {}
    goto: the_escape
```

### 5. Dance rounds (label `dance_rounds`)
- **Dance minigame**, three rounds, each a different dance (waltz; a reel; the third is a surprise).
  Rhythm prompts on the beat; the left stick steers the couple around the floor. **Mabel steers too:**
  she is trying to dance him toward the side door where the brigade waits; Cash is trying to dance her
  toward the crowd and the gang (where the agents can't act; Handbook rule 2). A tug-of-war meter shows
  who's leading.
- **Cover per round:** if `dance_well`, each round danced cleanly costs **-5 Cover** (gang watching).
  If `dance_badly`, each round costs nothing but Mabel's lead meter grows faster (she's stronger when
  he's not trying). The player can switch mid-dance (press "Dance properly" to win the lead back at a
  Cover cost).
- **Round 1, the waltz.** Mabel: "One-two-three, one-two-three, door-two-three!"
- **Round 2, a reel.** The whole hall joins in. The gang dances around them. Lines:
  - **LETTIE** *(spinning past)*: "Where'd you learn to dance like that?" *(if well)* / "You dance like a horse falling downstairs." *(if badly)*
  - **PRATT** *(spinning past, if well)*: "Faculty ball! They have *faculty balls*!"
  - **CAPTAIN** *(spinning past, laughing, which she never does)*: "Step Nothing, Cash! Step Nothing!"
- **Round 3, the surprise.** Mabel nods to the bandmaster. **AHLBERG:** "And by special request, an old
  favourite from back east!" The band strikes up **The Harrowgate Quadrille**.
  - **[CASH stops dead. His feet know this. They start, on their own, the opening figure, the one he
    danced at his christening's tenth anniversary in front of four hundred people.]**
  - `[HABIT CHECK: refined (dance the Quadrille's opening figure perfectly, from muscle memory) / rough (stop, stamp, break the figure) | -5, witnesses: gang]`
  - > If refined: **MABEL:** *(misty)* Oh, you *remember*. **PRATT** *(across the room, to Hen)*: "He knows the steps. Why does he know the steps?" **HEN:** *(watching)* "Same reason he hums it."
  - > If rough: **MABEL:** *(sighing, fond)* Spoilsport. *(She dances the figure alone, beautifully, for one bar, for herself.)*
  - Writers' note: this is the waltz he hums when nervous (characters.md). Players who've noticed it get
    the joke on the first bar.
- At the end of Round 3, whoever holds the lead decides: if Mabel, they're at the side door and **goto
  `the_escape`** starting next to the brigade (harder). If Cash, they're in the middle of the gang and
  Mabel lets him go with a curtsy ("Dance card's full, then. Lovely."), **goto `the_escape`** from the
  centre (easier).

### 6. The cake (cutscene, then choice)
**[As the dance ends, the CAKE is wheeled to the centre of the room for the cutting. Six tiers, white, with
sugar snowflakes. On the top, where the bride and groom figures should be, there is a single sugar figure:
a tall, grave man in evening dress, with fine cheekbones, an expression of melancholy refinement, and a
tiny sugar top hat. It looks exactly like Cash's wanted poster. It looks more like Cash.]**

> **MABEL:** *(to herself, with deep professional satisfaction)* The topper.
> **PIP:** *(pushing forward to see; the gang behind him)* Ooh, what's on top?

```choice
id: ch4_mabels_wedding.cake_topper
prompt: "(The gang is two seconds from seeing a sugar Cash in evening dress on top of the cake.)"
witnesses: [chr_pip, chr_captain, chr_lettie, chr_pratt]
timer_s: 4
default: d
options:
  - key: a
    label: "Eat it."
    tag: rough
    line: "(CASH steps past Pip, lifts the sugar figure off the cake, and eats it, head first, in two bites, while looking the bride in the eye.)"
    reply:
      - "FREYA: (stunned) ...That was the TOPPER."
      - "CASH: (chewing) Tradition. Where I'm from. Tall man eats the topper. Good luck."
      - "SILAS: (delighted) Is it? I've never heard of that! (to the hall) TALL MAN EATS THE TOPPER!"
      - "THE HALL: (cheering) TALL MAN EATS THE TOPPER!"
      - "MABEL: (watching her sugar Cash disappear; wistful) Four days, that took."
    effects: {cover: 2, flags_set: [topper_eaten]}
  - key: b
    label: "Shoot it."
    tag: rough
    line: "(CASH draws and fires once. The sugar figure explodes into a fine white mist that settles over the cake like fresh snow.)"
    reply:
      - "(Silence. Two hundred miners. The band stops.)"
      - "CASH: (holstering) ...Winter Wonderland."
      - "FREYA: (after a long beat, laughing) It's SNOWING on the CAKE!"
      - "THE HALL: (applause)"
      - "CAPTAIN: (low, to Cash) Was that necessary?"
      - "CASH: It was a bad likeness."
    effects: {cover: 1, honor: -1, flags_set: [topper_shot]}
  - key: c
    label: "Swap it for the ice swan's head."
    tag: refined
    line: "(CASH snaps the head off the nearest ice swan, palms the sugar figure into his coat, and sets the swan's head on top of the cake with a florist's precision.)"
    reply:
      - "PIP: (arriving) ...It's a swan's head."
      - "CASH: Swans mate for life."
      - "PIP: (deeply moved) Oh. (to the hall) SWANS MATE FOR LIFE!"
      - "FREYA: (tearing up) That's beautiful."
      - "LETTIE: (squinting at the cake, then at Cash's coat, which is dripping slightly) ...You've got sugar on your lapel."
    effects: {cover: -2, flags_set: [topper_kept]}
  - key: d
    label: "[Do nothing.]"
    line: "(CASH does nothing. Pip sees it. The Captain sees it. Lettie sees it. Pratt sees it.)"
    reply:
      - "PIP: (delighted) It's CASH! It's Cash in a fancy suit!"
      - "PRATT: (peering) It's... remarkably like him. Around the cheekbones."
      - "CAPTAIN: (looking from the cake to Cash and back, slowly) Why is there a sugar you on a stranger's cake, Cash?"
      - "CASH: (no idea) ...Popular in Pickaxe. The poster."
      - "VIRGIL: (from the gift table, very quietly) In evening dress."
    effects: {cover: -10, flags_set: [topper_seen]}
```

- If `topper_kept`: item **Sugar Cash** (consumable; restores stamina; if eaten at camp, Cover -2 and Dee
  says "Is that *you*?").

### 7. The escape (label `the_escape`)
- **Social stealth** through the reception to the back door of the hall and out to the horse line, while
  the **Lasso Brigade** (Agents Dove, Kettle, Bobbin and three more; Agent Quiet at the main door)
  works the room. The gang is all over the hall and notices nothing (they are eating). Agents may not act
  within 4 m of a gang member (Handbook rule 2: they will not apprehend in front of the gang). So the gang
  is safe ground, moving and unreliable: Hob dancing, Dee at the buffet, the twins in the band.
- **Tools:** take a tray of punch from a server and walk with it (agents read you as staff for 8 s);
  hide behind the ice sculptures (they're melting: cover shrinks over time); join a dance line; send Pip
  for punch (he walks right into an agent and bows to her; she bows back; you slip past).
- **Agent barks (Lasso Brigade, polite, whispered):**
  - **AGENT DOVE:** "Sighted, by the swans. No. That's a swan."
  - **AGENT KETTLE:** "He's near the cook. We can't go near the cook. The cook looked at me."
  - **AGENT BOBBIN:** "He's taken a tray. He's very good with a tray. Is he staff? Are *we* staff?"
  - **MABEL** *(waving from the floor, delighted)*: "He's in the reel! Don't lasso in the reel! We'll take out a bridesmaid!"
  - **AGENT DOVE:** "Rope ready. Smile ready. *(beat)* Smile slipping."
  - **AGENT KETTLE:** "Rule two! Rule two! The fiddler's right there!"
- **Gang barks (oblivious, overheard while sneaking):**
  - **DEE:** "Who made this aspic? I want to fight them, and then hire them."
  - **GOLDIE** *(to Silas)*: "No, see, you pack it *tighter*—" **SILAS:** "—and it goes UP, not out!" **GOLDIE:** "Marry me." **FREYA:** "Oi."
  - **VIRGIL:** "Silver gravy boat. Silver sugar tongs. Silver *napkin rings*. *(writing)* Who. Is. Paying."
  - **WICK** *(to an agent, who is trying to get past him)*: "I knew your father." **AGENT BOBBIN:** "...You did, sir, actually. He was a Plunkett too." **WICK:** "Bad hat."
- **Reaching the horse line.** Biscuit, groomed by someone to a high and suspicious shine, waiting. A
  small card is tied to her bridle: *"Your horse has been brushed. She bit Agent Dove. Again. — M. T."*
- **If caught** (lassoed, struggle failed): **PLUNKETTED**, see below.

### 8. Back inside (or not)
- On escape, the player may ride back to camp or walk back into the hall through the front door, as if
  from the privy. If he walks back in, the last vignette plays:

> **LETTIE:** *(at the punch bowl)* Where'd you go?
> **CASH:** Air.
> **LETTIE:** You missed the groom's aunt crying at the cake. She cried at the cake for ten minutes. *(beat)* She kept saying "four days".

**[FREYA and SILAS find Cash by the door as the evening winds down. Freya hands him a slice of cake in a
napkin.]**

> **FREYA:** Thank you for coming. It's the nicest day we'll ever have, and we didn't pay a penny, and we don't know why. *(beat)* Do you know why?
> **CASH:** *(looking across the room at MABEL, who is dancing with Rufus's crutch)* Somebody wanted something. And they did it properly. *(beat)* Be happy. Don't ask.
> **SILAS:** *(sincerely)* I'll count the fuses twice.
> **CASH:** Count them three times.

**[As the gang leaves, MABEL, in the doorway, blows Cash a kiss. Then, to the agents behind her, briskly:]**

> **MABEL:** Pack up the swans. Not the cake. We'll eat the cake. Nobody's to be sad. Sad agents nap.

**Mission complete.**

---

## Plunketted: snowbound Courtesy variant
If caught at any point in the escape:
- Fade. Card: **PLUNKETTED.** Wake aboard the Courtesy, which is stopped on the Pickaxe & Peak Narrow
  Gauge **in a snowdrift**, snowed in to the windows, heating on, candles lit.
  > **POMFREY:** *(shaving him)* Good evening, Mr. Harrowgate. We're snowbound, sir. Nobody's going anywhere tonight, including us. I thought that might take the pressure off.
  > **POMFREY:** *(holding up a cup)* Hot toddy, sir. Mrs. Tuttle sent cake. She said to tell you "four days".
- **Escape level, snow variant:** the doors are drifted shut. Exits: the roof hatch (dig out, then a
  roof-run along the snowed-in train), the coal tender (tunnel through the drift), or the stove flue (very
  sooty: removes the Scrubbed status instantly, a first; Pomfrey is appalled: "Sir, the *flue*.").
- Pomfrey's thrown item on exit: **a hot brick wrapped in flannel** ("For your feet, sir. Mind the drop.
  It's further than it looks. Everything's further in snow.").
- Return to camp in evening dress and Scrubbed (standard Cover penalties) unless the flue was used.

## Fail conditions
| Trigger | Result |
|---|---|
| Lassoed and struggle failed | Not a fail: Plunketted (above). |
| Cash draws a weapon in the hall except in the cake choice | Mabel, through the crowd: "Not at a WEDDING, dear!" The weapon is lassoed out of his hand by Agent Dove. Resume. |
| Cash harms an agent | Not possible: the agents are unarmed and the gunplay is locked except for the cake shot. Punch and shove only (knocks them flat; they apologise). |

## Optional and ambient lines
- **REVEREND LUMLEY** (after the ceremony): "I've never had so many candles. I keep counting them. I keep getting a different number."
- **AHLBERG** (bandmaster, between dances): "The lady paid for new valves. New valves! We've never sounded so *on purpose*."
- **WREN** (if spoken to at the hall door during the escape, unhurried): "Do enjoy the evening, sir. The side door's covered. The front door's Mr. Quiet. I'd try the kitchen, if I were you, which I am professionally obliged not to say."
- **AGENT QUIET** (at the main door; card): *"MR. QUIET IS ALSO A GUEST."*
- **GRANDMA SIGNE BRUNVOLL** (Freya's grandmother, dancing with Hob): "Big lad. Soft hands. If I were sixty years younger I'd be sixty."
- **CAMP BARK, PRATT** (afterwards): "Faculty balls, Cash. I always imagined them. Candles. Latin toasts. A professor's waltz." **CASH:** "It's not like that." **PRATT:** *(hurt)* "Don't ruin it."
- **CAMP BARK, CAPTAIN** (to the fire, afterwards, to nobody): "Jacob and I danced at our wedding. In a barn. With a goat in the corner. *(beat)* Steps resume Monday."
- **NEWSPAPER** (next day, collectible, joke_news_14): MINER'S WEDDING IN PICKAXE "THE MOST LAVISH EVER SEEN"; GROOM "STILL NOT SURE WHO PAID".

## Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Outfit: rough best / evening dress | +1 / -10 | |
| Tie Pip's cravat (refined) | -2 | |
| Sit with the chapel (rough at the second check) / last man standing (refined) | 0 / -2 | |
| First dance: well / terribly / bolt | -5 per round danced well / 0 / 0 | |
| Quadrille opening figure (refined) | -5 | |
| Cake topper: eat / shoot / swap / nothing | +2 / +1 / -2 / -10 | 0 / -1 / 0 / 0 |
| Plunketted, return in evening dress | standard (bible 6.1, 6.4) | |

## Rewards
- The best camp morale of the chapter (systems: camp mood "Merry" for two in-game days).
- Slice of wedding cake (consumable; restores all cores).
- Optional: **Sugar Cash**.
- Pickaxe townsfolk attitude +1 (the gang were at Freya and Silas's wedding).
- Freya and Silas become friendly named NPCs: Freya runs the Glory Hole hoist (night shift, see
  `ch4_hard_currency`) and Silas works the powder store.

## Notes for builders
- The agency still never acts in front of the gang: everything the brigade does happens at the edges
  of the room. Builders: enforce the 4 m rule (Handbook rule 2) in AI.
- Freya and Silas are real people who really married. Mabel genuinely paid for everything. Do not make
  them agents.
- Dance minigame can be reused for town dances and saloon socials.

---

## New named characters in this mission
| id | Name | Role | Region / location | Voice note | First appears |
|---|---|---|---|---|---|
| `chr_freya` | Freya Brunvoll | the bride; hoist operator at the Glory Hole Mine | Pickaxe; Glory Hole head-frame | broad, red-cheeked, plain-spoken, practical, easily moved | `ch4_mabels_wedding` |
| `chr_silas` | Silas Pennock | the groom; powder man at the Glory Hole | Pickaxe; Glory Hole powder store | skinny, eyebrowless, says yes too early, adores explosions as much as Goldie | `ch4_mabels_wedding` |
| `chr_silvanus` | Reverend Silvanus Lumley | Pickaxe preacher | Pickaxe chapel | mild, nervous, counts candles | `ch4_mabels_wedding` |
| `chr_gustav` | Gustav Ahlberg | bandmaster, Pickaxe Miners' Brass | Pickaxe Miners' Hall | proud of his new valves; announces everything like a station master | `ch4_mabels_wedding` |
| `chr_primrose` | Agent Primrose Dove | Plunkett Lasso Brigade (the "Agent Dove" Biscuit keeps biting) | roving with Mabel | brisk, cheerful, perpetually bitten | `ch4_mabels_wedding` (named here; mentioned in Ch1 barks) |
| `chr_quentin` | Agent Quentin Kettle | Plunkett Lasso Brigade | roving with Mabel | anxious rule-quoter; terrified of cooks | `ch4_mabels_wedding` |
| `chr_winslow` | Agent Winslow Bobbin | Plunkett Lasso Brigade; second-generation agent (Wick knew his father) | roving with Mabel | earnest, slightly confused by trays | `ch4_mabels_wedding` |
| `chr_signe` | Grandma Signe Brunvoll | Freya's grandmother | Pickaxe | dry, flirtatious, ninety | `ch4_mabels_wedding` |
