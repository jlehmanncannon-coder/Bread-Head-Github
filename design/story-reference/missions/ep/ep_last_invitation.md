# ep_last_invitation: The Last Invitation

| Field | Value |
|---|---|
| Chapter | Epilogue, mission 10 of 10 (final mission; credits) |
| Giver | Senior Agent Horace Wren |
| Start | An engraved card on Cash's bedroll at dawn; then Lookback Hill, the hilltop above Second Thoughts |
| Prerequisites | all nine other epilogue missions |
| Unlocks | the credits; then post-game free roam (the Territory, the foal, the Friday Robbery or the People's Line, every repeatable activity) |
| Characters | everyone still standing: the whole gang, Wren, Mabel, Barty, Quiet, Pomfrey, Mrs. Plunkett, Corny, Honoria, Nanny Oakes, Winnie, Clementine (by `clementine_fate`), Grisewood, Granny Sorrow, Biscuit and the foal, Odette (Chairman endings), Mr. Tilley (photographer), Miss Opaline Fairbanks (novelist) |
| Showcases | social; a final shooting contest with Lettie; the picnic as a walkable "where are they now" scene; the credits over a photograph |
| Length | 20 to 30 minutes (plus credits) |
| Reason to exist | The agency that never napped, never shot, and never gave up, finally gives up, by throwing a picnic. Every thread gets its last line. Corny chooses. |
| Best laugh | Wren's invitation: *"You are cordially invited. You are, for once, not surrounded."* |

Ending tags as defined in `ep_second_thoughts`.

---

## Objectives

### 1. The card
**[CUTSCENE: dawn at Turnback Hollow. CASH wakes on his back, hands folded. On his chest, a silver tray.
On the tray, an engraved card. He did not hear anyone come in. He never does.]**
**[INSERT: the card.]**
> *The Plunkett National Detective Agency requests the pleasure of your company at a Picnic, Lookback
> Hill, at noon, upon the retirement of Senior Agent Horace Wren. You are cordially invited. You are, for
> once, not surrounded.*
**[On the back, in Wren's fountain-pen hand: "Bring the gang. Bring a blanket. Bring the horse. — H.W."]**
> **CASH:** *(reading it twice, then to Biscuit, who is watching from the horse line with the foal)* He's
> retiring.
**[BISCUIT snorts. The foal copies her.]**
- Around camp, every member has their own card. `[CHAIRMAN-]`: they have cards too. Wren invited
  everyone; Wren always invites everyone. **CAPTAIN** *(`[CHAIRMAN-]`, turning hers over)*: "He sent me one.
  *(beat)* He sent you one. *(beat)* He's put us on the same hill on purpose, the polite old snake."

### 2. Lookback Hill
**[A grassy summit above the town, the two hills and the footbridge below, the river, the Sandbar
Church, the new tunnel's smoke on the far ridge. Long white tablecloths on the grass. A string quartet.
A small brass band, also hired, for contrast. MABEL TUTTLE, in a flowered hat, at a sign that reads:
*TODAY'S THEME: A PICNIC, FOR ONCE.*]**
> **MABEL:** Welcome! Welcome! No lassos! *(she shows her empty hands)* I've left them in the wagon. I
> *checked* them in. Mr. Quiet has the ticket.
**[AGENT LAZARUS QUIET, enormous, at the entrance, hands Cash a card with a small bow.]**
> *(card)* "MR. QUIET IS OFF DUTY."
**[He hands him another.]**
> *(card)* "MR. QUIET IS ALSO A GUEST."

**Free walk: the picnic.** Every character is present; each is a short interactable scene (the
"where are they now", ending-dependent; see the Picnic Table below). The player may walk them in any
order. Three scenes are required before the main beats unlock: **Pomfrey**, **Barty** and **Lettie**.

#### Pomfrey
**[MR. POMFREY beside an enormous wicker hamper, unpacking it with tongs.]**
> **POMFREY:** Good afternoon, Mr. Harrowgate. Please don't move. *(he tucks a napkin into Cash's collar
> with one motion)* I'm nearly finished with the difficult part.
`[HABIT CHECK: refined (sit still and lift the chin for the napkin, as at age twelve) / rough (pull it out and wipe his mouth on his sleeve) | trust -2, witnesses: Pip, Dee]`
If rough: **POMFREY:** *(watching the napkin go, unmoved)* "Very good, sir. I'll fetch another. I brought forty."
> **CASH:** Pomfrey. Are you retiring too?
> **POMFREY:** The Courtesy has been decommissioned, sir. There is no one left to deliver. *(beat)* Mrs.
> Harrowgate has asked me back to the household. I've said yes. On the condition that I am occasionally
> permitted to throw things at you.
- `[CHAIRMAN-]`: **POMFREY:** "The Courtesy has been *sold*, sir. To you. You use it as an office. *(beat)*
  I've given notice. I bathed you fifty-one times, sir. I did it so you could escape. I cannot bathe a man
  who has stopped escaping."

#### Barty
**[AGENT BARTHOLOMEW FINCH, in his own grey suit, no disguise, standing by the lemonade. Nobody looks at
him. Guests walk past him. Mabel asks him, kindly, if he's with the caterers.]**
> **BARTY:** *(to Cash, low, thrilled)* Sir. I came as myself. No disguise. First time in four years.
> *(beat)* Nobody recognises me.
> **CASH:** I recognise you.
> **BARTY:** *(stricken)* Oh no. *(beat)* Was it the moustache? I'm not wearing a moustache.
> **CASH:** It's you, Barty.
> **BARTY:** *(slowly, a man discovering the meaning of life)* I'm the best disguise I've ever done.
- If `ep_engagement_party` played: **BARTY:** "Lady Ashbury knew which cake. She's the only one who's ever
  known which cake. I've written her a letter. I've signed it *a cake*."

#### Lettie (the last contest)
**[The hill's west edge. A row of bottles on a fence. LETTIE with her rifle and both hat bands.]**
> **LETTIE:** Forty-seven to forty-six. Last one. Ten bottles each. Then it's done. No more scores.
> **CASH:** Done forever?
> **LETTIE:** Done *on the hat*. *(she takes it off)* I'm out of hat.
- **Shooting contest** (the same rules as `ch1_bottles_and_manners`: ten bottles, timed, FOCUS allowed;
  Lettie's AI is at her best). The score on the hat is the player's real result.
- Before the last bottle, if the player is ahead or level:

```choice
id: ep_last_invitation.last_bottle
prompt: "(One bottle left. Lettie is watching your hands, not the bottle.)"
witnesses: [chr_lettie]
options:
  - key: a
    label: "Take the shot."
    tag: rough
    line: "(CASH takes it. Clean.)"
    reply:
      - "LETTIE: (a long breath, then grinning) Good. If you'd missed on purpose I'd have shot you."
    effects: {loyalty: {chr_lettie: 2}, flags_set: [lettie_final_honest]}
  - key: b
    label: "Miss on purpose."
    tag: kind
    line: "(CASH misses. Wide. Too wide.)"
    reply:
      - "LETTIE: (staring) That was on purpose."
      - "CASH: Wind."
      - "LETTIE: There's no WIND, Cash. (she walks to the fence, picks up the last bottle, and smashes it on the post by hand) Draw. It's a draw. Don't you EVER do that again."
    effects: {loyalty: {chr_lettie: 1}, flags_set: [lettie_final_draw]}
  - key: c
    label: "Hand her the rifle."
    line: "CASH: (holding out his rifle) You take it. With mine."
    reply:
      - "LETTIE: (taking it, weighing it) Your gun's too fancy."
      - "CASH: It's had the crest filed off."
      - "LETTIE: (firing; the bottle bursts) Still too fancy. (handing it back) That one counts for both of us. Forty-eight. Forty-eight."
    effects: {loyalty: {chr_lettie: 3}, trust: 3, flags_set: [lettie_final_shared, amends_lettie]}
```
- **[LETTIE takes a pencil and, on the inside of the hat's brim, where nobody will see, writes something.
She shows him. Not the score. A line in her beautiful handwriting: *"Best friend. 1888 to —"* and a
blank.]**
> **LETTIE:** You fill in the end. I'm not doing it. That's yours.
- `[CHAIRMAN-]` with no `amends_lettie`: Lettie wins the contest by default if the player loses or draws;
  she writes nothing on the brim. She puts the hat on and walks away. **LETTIE:** "It's done, Cash. No more
  scores." With `amends_lettie` she writes the line, slowly, and leaves the blank.

### 3. Wren
**[The hill's crest, under one tree. SENIOR AGENT HORACE WREN, tall, thin, melancholy, fountain pen
behind his ear, stands with a silver tray. On the tray, a single card. He waits until Cash arrives,
exactly, then turns.]**
> **WREN:** Good afternoon, Mr. Harrowgate. You are cordially invited.
> **CASH:** I came.
> **WREN:** You did. *(beat)* Forty-two heirs, sir. Forty-one enjoyed their inheritance. *(he looks at
> the picnic, the gang, the hill)* I believe you may be the only one who got it.
- `[CHAIRMAN+]` **WREN:** "You took the Chair, and every Friday you let it be robbed. I've read the
  minutes. I've never read anything so *improper*. *(beat)* I've framed one."
- `[CHAIRMAN-]` **WREN:** "You took the Chair, sir, and the Chair took you. *(beat)* I have pursued you for
  a year since, in my own time. Not to deliver you. To see if you were still in there." *(beat)* "I've seen
  you this month. On a jug train. In a mountain. In a church. At a grave. I'd say there's somebody in
  there."
- `[COUSIN]` / `[HORSE]` **WREN:** "You gave it to the right person. That's rarer than wanting it." `[HORSE]`:
  "The horse, I confess, I did not anticipate. Mrs. Plunkett has asked for her file."
- `[PEOPLE]` **WREN:** "A brakeman. *(the faintest smile)* We delivered you to the Convention, and you
  delivered the Convention to a gang of train robbers for a dollar. I've never closed a file with such
  satisfaction."
- `[WALKOUT±]` **WREN:** "You stood there and said nothing, sir, and the Agency had delivered you in good
  health, good order, and evening dress. *(beat)* The contract did not require you to *speak*. It is
  the only file in the Agency's history marked: *Delivered. Declined.*"

> **WREN:** I have one last invitation. *(he lifts the card from the tray)* It's not from the Agency.
> It's from me. *(He hands it over. It reads, in his hand: "Mr. Horace Wren requests the pleasure of your
> company. Indefinitely. No dress code.")*

```choice
id: ep_last_invitation.wren
prompt: "WREN: Mr. Horace Wren requests the pleasure of your company. Indefinitely."
witnesses: [chr_captain, chr_lettie, chr_corny]
options:
  - key: a
    label: "Accept."
    tag: refined
    line: "CASH: (with a small, perfect bow, which he does not try to stop) Mr. Harrowgate accepts with pleasure."
    reply:
      - "WREN: (bowing back, a fraction lower) Then I shall call on you. On Thursdays. With tea."
      - "CASH: You'll be early."
      - "WREN: I will be exactly on time, sir. It's merely that you are always late."
    effects: {flags_set: [wren_accepted]}
  - key: b
    label: "Decline."
    tag: rough
    line: "CASH: (tearing the card in half, very politely) Mr. Calloway regrets."
    reply:
      - "(WREN looks at the two halves. Then he laughs. Out loud. For the first time in the game. It is a startling, honking, delighted laugh, and every agent on the hill turns to stare.)"
      - "WREN: (recovering, wiping his eyes) Forty-two heirs, sir. Nobody has ever declined to my face."
      - "MABEL: (from the table, in tears) He LAUGHED."
    effects: {flags_set: [wren_laughed]}
  - key: c
    label: "Invite him to the gang."
    tag: kind
    line: "CASH: (taking a stub of pencil, writing on the back of the card, handing it back) The Grim Particulars request the pleasure of your company. Indefinitely. Dress code: mud."
    reply:
      - "WREN: (reading it twice) I've never been invited to anything, sir. I've only ever done the inviting."
      - "CAPTAIN: (from behind Cash, arms folded) He can stay if he does the dishes."
      - "WREN: (with immense dignity) Madam, I have never once in my life left a dish undone."
      - "DEE: (from the hamper, to Captain) Keep him."
    effects: {trust: 3, flags_set: [wren_joins_gang]}
```

### 4. Corny
**[CORNY WEBB, in a chair he has carried up the hill himself, under the tree, eyes closed.]**
> **CORNY:** I've decided, Cash. *(beat)* I'd like to say it out loud first to someone who won't make me
> feel badly either way.
> **CASH:** Go on.
> **CORNY:** The Agency has offered me Mr. Wren's post. Senior Agent. I'd never nap again. *(beat)* The
> gang has offered me the ridge. Lookout. I'd never be awake again. *(he opens his eyes)* What would you
> do?

```choice
id: ep_last_invitation.corny
prompt: "CORNY: What would you do?"
witnesses: [chr_corny]
options:
  - key: a
    label: "Stay. The ridge is yours."
    line: "CASH: Stay. Somebody has to watch the ridge. Vigilantly."
    reply:
      - "CORNY: (closing his eyes, settling into the chair, at total peace) Certainly."
    effects: {loyalty: {chr_corny: 3}, flags_set: [corny_stays]}
  - key: b
    label: "Go. You'd be the best."
    tag: kind
    line: "CASH: Go. You'd be the best Senior Agent they ever had. You already know where I'll be."
    reply:
      - "CORNY: (opening his eyes; for the first time in the game, wide awake) ...I would be good at it."
      - "CASH: You were good at it for two years and you were asleep."
      - "CORNY: (standing, straightening his coat) Then I'll be very good at it awake."
    effects: {loyalty: {chr_corny: 2}, flags_set: [corny_returns_agency]}
  - key: c
    label: "Don't let me choose."
    tag: half_truth
    line: "CASH: I'm not choosing for you. I spent my life being chosen for. You pick."
    reply:
      - "CORNY: (a long time) ...That's the rudest kind thing anyone's ever said to me."
      - "(He looks at the Agency table, at Wren, at Mrs. Plunkett. He looks at the gang's blanket, at the Captain, at Pip. He closes his eyes.)"
      - "CORNY: (eyes closed) I'll be on the ridge. But I'm keeping the pin."
    effects: {loyalty: {chr_corny: 3}, honor: 2, flags_set: [corny_stays, corny_keeps_pin]}
```
- `corny_returns_agency`: WREN pins the Senior Agent's silver eye on Corny's lapel. **WREN:** "Agent Webb.
  Status: *Responsive.*" The gang applaud; the Captain says: "Step Fifteen: we get robbed by a Plunkett.
  Politely." **CORNY:** "I'll send an invitation."
- `corny_stays`: Corny walks to the Agency table and hands Wren his pin. If `corny_keeps_pin`, he takes it
  back after a moment and puts it in his pocket. **WREN:** "Agent Webb. Status: *Retired. Vigilantly.*"

### 5. Mrs. Plunkett
**[The Agency table. MRS. CONSTANCE PLUNKETT, seventy-one, small, upright, in a high-backed chair Pomfrey
has carried up the hill. She has not been observed asleep since 1861. She watches the picnic like a
headmistress watching an exam. The quartet plays the Harrowgate Quadrille, slow. The sun is warm. The
bees.]**
> **MRS. PLUNKETT:** *(to Cash, as he passes)* Mr. Harrowgate. You were a pleasure to pursue. *(beat)* That
> is not a compliment. It is an invoice. Mrs. Harrowgate has paid it.
> **CASH:** Thirty-three years, and nobody's ever been late.
> **MRS. PLUNKETT:** You were four minutes early, at the end. *(beat)* It spoiled my record. I was
> furious. I've never been so pleased.
**[She folds her hands. The quartet plays. The sun. The bees. Her eyes close. They do not open.]**
**[The entire Plunkett Agency, every agent on the hill, freezes. Mabel's cup stops at her lips. Barty
drops a sandwich. Mr. Quiet turns, very slowly. The quartet's cellist misses a note.]**
> **WREN:** *(barely a whisper)* Nobody move.
**[A tiny, ladylike snore.]**
**[WREN takes off his coat and lays it over her, with infinite care. He turns to the whole hill.]**
> **WREN:** *(very quietly)* Agents do not nap. *(beat)* Agents may, in emergencies, close their eyes
> vigilantly.
**[MR. QUIET steps forward. He looks at Mrs. Plunkett. And for the first and only time in the game, he
speaks, in a voice like a cathedral bell, very softly.]**
> **QUIET:** Congratulations.
**[He hands Cash a card. It reads: "MR. QUIET HAS SAID IT NOW. HE WILL NOT SAY IT AGAIN."]**

### 6. The picnic table (where are they now)
Walkable interactables; each gives a last line. Lines depend on ending and earlier flags. Implement as
a table of variants; key lines below.

| Who | Last line (default) | Variants |
|---|---|---|
| **Captain** | "Step Fifteen, children. We have a picnic." **GANG:** "STEP FIFTEEN!" | `captain_farm_*`: "I'm planting sorghum. Nobody's to complain." `[CHAIRMAN-]` no amends: she sits on the far blanket; see Blankets. |
| **Deacon** | "That reminds me of a man I knew. *(beat)* It's you, son. I'll tell it some other time." | `deacon_silent`: "Some things stay buried. Some things don't. I'm still deciding which this is." |
| **Dee** | "Sit. Eat. It's a different stew." **CASH:** "Is it?" **DEE:** "It's a picnic. It's a *different* different stew." | `toast_dee`: she serves Cash first, which she has never done. |
| **Pratt** | "*Finis coronat opus.* *(beat)* Don't correct me." **CASH:** "It's right." **PRATT:** *(misting)* "I KNOW." | school variants from `ep_volumes_n_to_z`. |
| **Hob** | holding the foal's lead: "Friend. She'll be ready to ride by spring. *(beat)* She chose you. I asked her." | `hob_stud` variants. |
| **Pip** | bows to Nanny Oakes; she tells him his bow is "perfectly adequate"; he is destroyed with joy. | `pip_junior_enforcer` / `pip_apprentice_hob` / `pip_hats` (he wears Orville's hat; Orville, on the next blanket, is furious). |
| **Goldie** | "That's not a big bang." *(she gestures at the whole picnic)* "That's a big bang." | Polytechnic variant: "Tuesdays, Cash. Small things. I've already blown up a Tuesday." |
| **Rufus** | a wasp, a sunburn and a dropped pie, all in one minute. "Isn't it a *lovely* day?" | `saved_rufus_in_seam`: "You came in. I'll never forget it. I mean, I might, I got hit on the head again." |
| **Twins** | playing each other's instruments, furious, beautifully. | `ballad_biscuit_verse`: the ninth verse (below). |
| **Nell** | "Picnic's two hundred metres from the halt. You walked it in four minutes eleven. We can do three fifty." | `nell_stole_three_fifty`: *Three Fifty* steams past on the line below, whistle tied down. |
| **Wick** | "I knew your father." *(to Wren)* "I knew *your* father." **WREN:** *(gravely)* "Do give him my regards." | |
| **Hen** | "Rider. Every direction. All friends. *(beat)* Strange." | `hen_deputy`: the star on her coat, under her lapel. |
| **Corny** | per `corny_*`. | |
| **Honoria** | on a blanket with Nanny Oakes and Granny Sorrow; the three of them playing cards; Granny is cheating; Nanny knows; Honoria is cheating better. | `honoria_circus`: in her ring costume under her coat. `honoria_letters`: she hands him a letter in person. "Week 262. Read it now." It says: *Stand up straight. You did.* |
| **Winnie** | with a timetable: "The 9:40 was on time today. *(beat)* I'll never get used to how that feels." | `[WALKOUT-L]`: in a duster, an outlaw: "I robbed Father's 9:40 this morning. It was late. I've never felt *better*." |
| **Clementine** | per `clementine_fate`: engaged eventually / forever / bitten / released / waiting / gone / rode off / partners / talking to her mother. | `clementine_gone`: not present. A card on Cash's blanket: *"Cornelius. No. — C."* |
| **Grisewood** | "I have laid out your picnic things, sir. I didn't know where you'd be. I laid them out on several hills." | |
| **Granny Sorrow** | "Ninety-one and I've never been to a picnic with the law and the outlaws on one hill. *(beat)* That's a decision." | |
| **Odette** | (Chairman) "Sir, for the minutes. Is this a board meeting?" **CASH:** "Yes." **ODETTE:** *(putting down her pencil for the first time in the game)* "Then I'm taking the afternoon." | |
| **Opaline** | the dime novelist, with the final instalment: *Cash Calloway, Terror of the Rails: The True Account.* "Every word's right this time. *(beat)* It's selling terribly." | |
| **Biscuit** | with the foal, on the best grass, shining like money, not muddied at all. Cash does not muddy her. | `[HORSE]`: a small top hat is on the grass beside her. Nobody puts it on her. She is looking at it. |

**The ninth verse** (if `ballad_biscuit_verse`), two lines, the twins on swapped instruments:
> *And Biscuit was there for the whole of it, true, / and she shone like the money, and she never once knew.*
> **ABSALOM:** "It rhymes." **AMOS:** "It's *true* and it rhymes." **ABSALOM:** *(near tears)* "That's never happened."

### Blankets (`[CHAIRMAN-]` only)
In the low-honor Chairman ending, the gang sits on a far blanket and Cash on his own. Each `amends_*` flag
set during the epilogue moves that member (or pair) to Cash's blanket during the picnic, one by one,
without comment. Flags: `amends_captain`, `amends_lettie`, `amends_deacon`, `amends_pratt`, `amends_hob`,
`amends_dee`, `amends_pip`, `amends_goldie`, `amends_nell`, `amends_twins`, `amends_winnie`,
`amends_clementine`, `amends_honoria`.
- 0 to 4 moved: the credits roll on Cash alone with Odette, at the far end of the hill. The final shot is
  the bible's: him alone, very clean. The photograph is taken anyway; he is at its edge.
- 5 to 9: the two blankets end up touching. The Captain, without looking, passes him the stew.
- 10 or more: the gang picks up its blanket and lays it over his. **CAPTAIN:** "Don't make a speech."

### 7. The photograph (credits)
**[MR. AMBROSE TILLEY sets up his camera on a tripod at the edge of the hill.]**
> **TILLEY:** Everybody! *Everybody!* Hold still! Hold very still! Hold still for *forty seconds*!
**[Everyone arranges themselves. The Captain in the centre. The agents on one side. The gang on the
other. They mix. Biscuit and the foal. Mrs. Plunkett asleep in her chair under Wren's coat.]**

```choice
id: ep_last_invitation.photograph
prompt: "TILLEY: Forty seconds! Where do you stand?"
witnesses: [chr_captain, chr_lettie, chr_pip, chr_dee]
options:
  - key: a
    label: "In the middle."
    line: "(CASH steps into the centre, beside the Captain.)"
    reply:
      - "CAPTAIN: (out of the side of her mouth, not moving) Don't hold your cup like that."
      - "CASH: (not moving) I'm not holding a cup."
      - "CAPTAIN: You're holding your hand like you are."
    effects: {flags_set: [photo_centre]}
  - key: b
    label: "At the back."
    line: "(CASH goes to the back row, the tall row, beside Hob.)"
    reply:
      - "DEACON: (from his chair in the front) That's my seat, son. The back. (beat) Go on. Take it. I don't need the door anymore."
    effects: {flags_set: [photo_back]}
  - key: c
    label: "Next to Biscuit."
    line: "(CASH kneels in the grass beside Biscuit and the foal.)"
    reply:
      - "HOB: (approving) Good."
      - "(BISCUIT, unasked, rests her head on his shoulder for the forty seconds. The foal falls asleep against his knee.)"
    effects: {flags_set: [photo_biscuit]}
```
- **[The forty seconds. The image holds still. In the stillness: a cough. A giggle from Pip. Rufus is
  stung by a bee and holds perfectly still anyway. Mrs. Plunkett snores. Clementine (if present) bites
  Cash's ear on second twenty-nine. The photograph takes.]**
- **CREDITS** roll over the developed photograph, with the twins' Ballad, all verses, swapped
  instruments, and the camera slowly finding each face. The opening shot is set by `ep_first_*` from
  `ep_second_thoughts`.

### 8. Final title card (by ending)
- `[CHAIRMAN+]` *"Every Friday at noon, the Chairman is robbed. He has never once been late for it."*
- `[CHAIRMAN-]` (0 to 4 blankets) *"He had forty million dollars. He had the Chair. He had a very clean
  suit."* (5 or more) *"He was late for a board meeting. He has never been happier to be late."*
- `[COUSIN]` *"The 9:40 is on time. The outlaw is not. Both are doing well."* `[HORSE]` adds a second card:
  *"The Chair Emerita declined to comment. She was eating."*
- `[PEOPLE]` *"THE PEOPLE'S LINE. COMPANY RULE ONE: HORSES RIDE FREE. COMPANY RULE TWO: THE BRAKEMAN IS
  DOING HIS BEST."*
- `[WALKOUT+L]` *"He never said 'present'. Somebody else did. It turned out fine."*
- `[WALKOUT-L]` *(a telegram, typed)* "PROUD OF YOU. STILL CROSS. STILL WRITE. ALSO YOUR UNCLE IS
  INSUFFERABLE. ROB HIM MORE. MOTHER."
- Then, all endings, the last card, in the grim register: *"The Territory, 1894. Every man out here is
  running from something."* Beat. *"Cash Calloway stopped."* Beat. *"He's still not sure what a nickel is
  worth."*

---

## Fail conditions
None. The mission cannot fail. The shooting contest has no lose state; the score is the score.

## Optional and ambient lines
- **MABEL** *(to everyone)*: "No lassos! No nets! I keep reaching for them! It's like a phantom limb!"
- **BARTY** *(to every passing guest)*: "Hello! It's me! Agent Finch!" **GUEST:** "Who?" **BARTY:** *(radiant)* "*Exactly.*"
- **POMFREY** *(as Cash leaves the hill at the very end, post-credits)*: "Sir!" *(throws something)* "Your hat." *(It is his old hat. The one from Chapter 1. The one Virgil deducted.)* "Mind the river."
- **WREN** *(post-credits, if `wren_joins_gang`, at camp, doing the dishes in a waistcoat)*: "Mrs. Ruiz, the stew pot. Is it a different pot?" **DEE:** "It's the same pot." **WREN:** "Then it's a different stew." **DEE:** *(a long, approving look)* "Keep him."
- **GRISEWOOD** *(found on every hill in the post-game, beside a neatly laid-out pair of slippers)*: "Sir."
- **NANNY OAKES** *(to Cash, last line)*: "Cornelius." **CASH:** "Nanny." **NANNY OAKES:** *(looking at his elbows, which are on the picnic blanket)* "...Fine. *Fine.* Show me your teeth." *(He does.)* "Ah. You *are* happy. Well. Drat."

## Cover / honor
| Event | Trust | Honor |
|---|---|---|
| Last bottle: take / miss / share | 0 / 0 / +3 | |
| Wren: accept / decline / invite | 0 / 0 / +3 | |
| Corny: stay / go / you pick | | 0 / 0 / +2 |

## Rewards
- The **Photograph** (collectible; the in-game image is generated from who was present and where Cash
  stood).
- Post-game free roam with all relationships in their final state.
- **Wren's Fountain Pen** (trinket; Cash can now sign the guest book in every town, which unlocks a
  hidden newspaper headline per town).
- If `corny_returns_agency`: Agency "invitations" from Corny arrive in the post-game as friendly side
  missions, each with a theme.

## Notes for builders
- Mrs. Plunkett's nap is a sequence the player triggers by being within 8 m of her chair after the
  Corny scene; the whole hill's ambient barks stop for its duration, then resume at half volume.
- Mr. Quiet's single spoken word is the only line of VO for the character in the whole game. Cast
  accordingly.
- The photograph composition uses the `photo_*` flag, `clementine_fate`, the Blankets count, Corny's
  choice, and whether Wren joined the gang (he stands with them, not the agents).
