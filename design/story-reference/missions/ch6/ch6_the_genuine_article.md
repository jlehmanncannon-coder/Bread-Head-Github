# ch6_the_genuine_article: The Genuine Article

| Field | Value |
|---|---|
| Chapter | 6, mission 7 of 14 (new; slots after `ch6_bottomfeeders`) |
| Giver | Ignatius "Scholar" Pratt |
| Start | Ophelia Gristle's flatboat camp, then the *Gilt Edge*, a floating card saloon moored on the Mudcat below Crawdad Landing |
| Prerequisites | `ch6_bottomfeeders` |
| Unlocks | `ch6_the_prosperity` (the *Gilt Edge*'s captain sells Cash the *Prosperity*'s mooring schedule, see Part 6; Winnie's itinerary in canon confirms it) |
| Teaches / showcases | social stealth as yourself (no disguise, a gossip columnist's attention meter), forgery assist (intercepting and rewriting carrier-pigeon notes), five-card draw at a high table with a partner signalling, saloon gunfight (chandelier, flipping tables for cover, paddle-wheel housing), boat-to-boat jump escape |
| Length | 22 to 28 minutes |
| Reason to exist | Pratt's mend, and the owner's riverboat card game. Pratt's wound is that Cash corrected him for five years. Tonight Pratt needs the one thing he has always counterfeited: a real gentleman. Cash has to walk onto a riverboat as Cornelius Harrowgate IV, in public, for the first time since he ran, and let Pratt be the clever one. |
| Best laugh | Pratt, intercepting the columnist's pigeon and rewriting her note in her own hand: "HEIR NOT ABOARD. SAW ONLY A PROFESSOR. DEFROCKED." |

---

## Part 1: The pitch

**[Night. Gristle's Reach: Ophelia's flatboats, lashed together in the slow bend: lanterns, a still,
the card barge under its stolen maroon awning. Cash is helping a Bottomfeeder mend a net (badly). A figure in a frock coat two sizes too
large steps off a pirogue with a carpetbag and a look of tremendous purpose. PRATT.]**

> **OPHELIA:** *(not looking up from her solitaire)* Your encyclopaedia's here, rich boy.
> **PRATT:** Cash. *(beat, with effort)* Cornelius. *(beat)* I don't know what to call you, and I've been rehearsing on the pirogue for an hour.
> **CASH:** Cash is fine.
> **PRATT:** Is it? Is it *fine*? It was a *joke*, Cash. We named you after money because you didn't have any. The joke has turned out to be on *us*, and I'm the one who has to explain irony to Rufus.

**[He sets down the carpetbag and opens it on the card table: a forged letter of introduction on
very good paper, a monocle, a calling card case, a Latin dictionary (volume one of two, A to M).]**

> **PRATT:** The gang is broke. Virgil kept the strongbox. Virgil, it transpires, *was* the strongbox. Dee is making stew out of a stew. The Captain is on Step Eleven and Step Eleven has no money in it. *(He taps the table.)* So I've a con. The *Gilt Edge*, moored downriver. High table, every Saturday. A land speculator out of Grand Terminus, a Mr. Aldridge Clutterbuck-Hale, plays for farm notes. Mortgages, Cash. Big Lonesome mortgages, bought for a song from the Harrowgate Savings & Trust when they called them in.
> **CASH:** *(very still)* Thorne's Crossing?
> **PRATT:** Not that one. That one's under a track. But eleven others. Clutterbuck-Hale would sell his own mother's note to sit at a table with a Harrowgate. *(beat)* I have been a counterfeit duke in nine towns. I've been a baron, a bishop, and once, briefly, a sultan. Tonight I require the genuine article.
> **CASH:** You want me to go aboard as myself.
> **PRATT:** I want you to go aboard as yourself. I'll be your private secretary. Doctor Ignatius Pratt, LL.D. *(beat)* I've always wanted to be an LL.D. I don't know what it is. It has two L's. That's double the authority.

**If `intheknow_pratt`** (Pratt learned the truth in a Hard Questions scene and has been taking lessons):
> **PRATT:** And before you say it: yes, I know what LL.D. means now. *Legum Doctor*. Doctor of Laws. Plural. You taught me that in a hayloft in the Whisperpines at two in the morning. *(beat)* I'm still going to say it wrong in front of them. Old habits. Protective ones.

```choice
id: ch6_the_genuine_article.pitch
prompt: "PRATT: Tonight I require the genuine article."
witnesses: [chr_pratt]
options:
  - key: a
    label: "Ask why me."
    tag: kind
    line: "CASH: You could have asked Clementine. She's posher than I am and she'd charge you. Why'd you come to me, Pratt?"
    reply:
      - "PRATT: (a long pause, then, quietly) Because you're the only one who ever bothered to correct me."
      - "CASH: I thought you hated that."
      - "PRATT: I did. I do. (beat) But nobody corrects a man they've given up on."
    effects: {trust: 2, loyalty: {chr_pratt: 1}}
  - key: b
    label: "I'm in. As myself."
    tag: half_truth
    line: "CASH: I'm in. Cornelius Phineas Harrowgate the Fourth. All of it. Out loud."
    reply:
      - "PRATT: (thrilled, appalled) You say it like a man reading his own gravestone."
      - "CASH: It's the first time I'll have said it where anyone can hear."
      - "PRATT: Then say it with your chin up, Your Grace. (beat) That was a joke. Mostly."
    effects: {honor: 1, flags_set: [genuine_full_name]}
  - key: c
    label: "Give it a false title."
    tag: deflect
    line: "CASH: I'll go as a Harrowgate. Not that one. A cousin. Lord Calloway, of somewhere far."
    reply:
      - "PRATT: (scribbling on a calling card) The Margrave of Mild Peril. It's got everything. Grandeur. Geography. Some risk."
      - "OPHELIA: (from the solitaire) A margrave's a German. You can't do a German. You can't even do a cowboy."
      - "PRATT: He'll do a margrave beautifully. He'll do it out of spite."
    effects: {flags_set: [genuine_margrave]}
```

- `genuine_full_name` makes the columnist's attention meter (Part 3) start higher but makes
  Clutterbuck-Hale's stakes in Part 4 larger ("A Harrowgate! At my table! In *person*!"). `genuine_margrave`
  starts the meter lower but Clutterbuck-Hale plays smaller until Cash proves himself.

### 1. Dressing the secretary
**[Ophelia's flatboat has a wardrobe: a steamer trunk of clothes the Bottomfeeders have relieved
from passengers over eight years. Cash picks out his own evening dress in under a minute without
looking. Then he turns to Pratt.]**

- **Dress Pratt** (a short interaction: coat, waistcoat, cravat, pocket square). Pratt's own choices
  are all wrong in specific ways (a waistcoat with a fish on it; a cravat tied like a noose). Cash's
  hands fix each one. The player chooses how.

[HABIT CHECK: refined / rough | trust 0] *Tie Pratt's cravat properly, close, the way a valet would,
in silence* / *toss it to him and tell him to "make it look rich".*
- **Refined:** Cash ties it, adjusts the collar, steps back. Pratt doesn't breathe for the whole thing.
  Pratt, looking at himself in a bit of mirror: "...I look like I've *read* M." Pratt loyalty +1.
- **Rough:** Pratt ties it himself, like a noose. Cash winces and says nothing. All night, the
  columnist's attention meter fills 10% faster near Pratt ("Who tied *that*?").

---

## Part 2: The *Gilt Edge*

**[A three-deck sternwheeler, painted cream and gold, that hasn't moved from its moorings in years.
Every window lit. A string trio on the hurricane deck playing something by somebody's nephew. Ophelia
poles them alongside in a pirogue and holds it there.]**

> **OPHELIA:** I'll be under the paddle wheel with three boats. You come out loud, jump for the wheel housing. You come out quiet, walk. *(beat)* Nobody's ever come out of the *Gilt Edge* quiet.

### 2. Board
**[The gangway. CAPTAIN JOLYON FAIRCLOUGH, sixties, a cream uniform with gold frogging, has the air of a
man who gave up navigating to run a restaurant.]**

> **FAIRCLOUGH:** Welcome aboard the *Gilt Edge*, finest floating establishment that doesn't float anywhere. *(reading the card Pratt hands him; varies by name)* A Harrowgate. *(He looks at Cash. He looks at the cufflinks. He takes his cap off.)* Sir. We are honoured. We have a cabin. We have a *better* cabin. I'll have someone sleep somewhere else.
> **PRATT:** Doctor Pratt. LL.D. His secretary.
> **FAIRCLOUGH:** *(not looking at Pratt at all)* Of course.

**[Cash walks onto the salon deck. Without thinking, he hands his hat to the coat girl and tips her.
He tips her a dollar. His whole dollar from the boil. He stands looking at his empty hand.]**

> **PRATT:** *(aside, horrified)* That was your *wages*.
> **CASH:** *(quietly)* I know. It's how you walk into a room.
> **PRATT:** It's how *you* walk into a room. *(beat)* It was beautiful. Never do it again.

*(The coat girl, if spoken to later: "He tipped me a dollar. Nobody tips the coat girl. Come on, I'll
show you where the back stairs are." She becomes a shortcut to the paddle-wheel housing in Part 5.)*

---

## Part 3: The columnist

**[The Grand Salon. Crystal chandelier the size of a rowboat. Card tables, a roulette wheel, a long
bar. At a corner table, alone with a pot of tea, a notebook, and a wicker basket beside her chair:
LADY ERMENGARDE MUMFORD-LISK, fifties, the *Terminus Clarion*'s society columnist. She sees Cash.
Her pencil starts moving before he's finished crossing the room.]**

### 3. Stop the pigeons (social stealth and forgery)
- **The attention meter:** Ermengarde's gaze is a cone; time spent inside it fills her meter. Each
  third of the meter, she finishes a note, rolls it, and gives it to her maid, who climbs to the
  hurricane deck coop and sends a **carrier pigeon** to the *Clarion* office in Grand Terminus.
- **Each pigeon that flies** with a true note adds one Ironside squad to Part 5 (a telegraph relay
  from the *Clarion* to the H.T. tips off the local Ironside post; it arrives fast because the
  *Prosperity* is only a few miles off).
- **Intercept the note** before the pigeon flies: tail the maid up the back stairs, or lift the note
  from the basket (pickpocket), or charm Ermengarde into telling you what she's writing.
- **Pratt forges the replacement.** Bring the stolen note to Pratt; he studies her hand for ten
  seconds and writes a new one in it. The player picks the replacement text from Pratt's three
  suggestions each time (all are funny; each has a small different effect on Part 5):

| Pratt's forgery | Effect |
|---|---|
| "HEIR NOT ABOARD. SAW ONLY A PROFESSOR. DEFROCKED." | No squad. Pratt: "It's the truest thing I've ever believed." |
| "HEIR ABOARD. HAS GONE TO FAT. MOUSTACHE. NOBODY WOULD WANT HIM." | No squad. Next week's *Clarion* runs it; Cash is mildly offended in Chapter 7. |
| "HEIR ABOARD THE *PROSPERITY*. URGENT." | Sends one Ironside squad to the wrong boat. Part 5 has one *fewer* squad. Pratt: "*Misdirectio*. That's not Latin. It should be." |

- **Talking to Ermengarde** is possible (and risky):

> **ERMENGARDE:** Mr. Harrowgate. *(or: My Lord Margrave.)* We've met. You were four. You bit a bishop at your own christening.
> **CASH:** That was Lady Clementine Ashbury. I was the one bitten.
> **ERMENGARDE:** *(writing)* "Heir. Still sore about it." Marvellous. Do sit.

```choice
id: ch6_the_genuine_article.columnist
prompt: "ERMENGARDE: Do sit. Tell me everything. My readers are starved."
witnesses: [chr_pratt]
options:
  - key: a
    label: "Blame the secretary."
    tag: blame
    line: "CASH: I'm afraid all my statements go through Doctor Pratt. LL.D."
    reply:
      - "PRATT: (sliding into the chair, magnificent) Madam. His Grace's movements are a matter of the utmost discretio. Ad hoc. Ad nauseam. Ad infinitum."
      - "ERMENGARDE: (writing) 'Secretary speaks Latin like a man falling down stairs.' Divine."
      - "PRATT: (aside to Cash, thrilled) She's writing me DOWN."
    effects: {loyalty: {chr_pratt: 1}, flags_set: [ermengarde_met_pratt]}
  - key: b
    label: "Talk about the weather."
    tag: deflect
    line: "CASH: The humidity on the Mudcat this time of year is remarkable. Have you tried the iced tea?"
    reply:
      - "ERMENGARDE: (writing) 'Heir discusses humidity.' (beat) Oh, that's even better. That's so much better. That's a whole column."
    effects: {}
  - key: c
    label: "Give her a true story."
    tag: half_truth
    line: "CASH: Last Saturday I got a village out of a flood in a crawfish boat. Nobody knew who I was. It was the best night of my life."
    condition: "has_flag(wrote_mother_flood) or has_flag(flood_credit_boat) or has_flag(flood_credit_true_name) or has_flag(flood_credit_corny)"
    reply:
      - "ERMENGARDE: (pencil stopped) That's not a society item."
      - "CASH: No."
      - "ERMENGARDE: (closing the notebook, oddly gently) I'll hold that one. Some things are better as rumours. People believe rumours."
    effects: {honor: 2, flags_set: [ermengarde_holds_story]}
```

- Option c's condition is true for anyone who played `ch6_nobody_watching` (all its name branches set
  a flag), so in practice it's always offered; the condition guards replays that skip the mission.
- `ermengarde_holds_story`: her meter stops filling for 90 s.

---

## Part 4: The high table

**[A private table behind a velvet rope. MR. ALDRIDGE CLUTTERBUCK-HALE, forty, a handsome man with an
expensive tan and the hands of someone who has never carried anything, stands to greet them. The
dealer, MR. RUEL SKEEL, small, silent, sleeve garters, shuffles like falling water. A leather
document case sits at Clutterbuck-Hale's elbow. Two men in grey coats stand behind him.]**

> **CLUTTERBUCK-HALE:** A *Harrowgate*. At my table. Do you know, I've bought eleven farms from your family's bank this year? Eleven! At nine cents on the dollar! I feel I should send your uncle flowers.
> **CASH:** *(sitting)* He'd like that. He likes things that die on schedule.
> **CLUTTERBUCK-HALE:** *(delighted, not understanding)* Ha! Yes!
> **PRATT:** *(sitting just behind Cash's shoulder, as a secretary should)* Shall we say five-card draw, gentlemen. Table stakes. *Caveat emptor.*

### 4. Play (card minigame)
- Tell Brag rules (five-card draw, from `ch6_bottomfeeders`), three hands, then the final hand. Skeel deals honestly. Pratt signals from behind
  Clutterbuck-Hale's sightline using **Latin phrases** for card information. His signals are a mechanic:
  he reads Clutterbuck-Hale's hand off the reflection in the window (a cheat) and the player can *use*
  his information or ignore it.
  - "*Tempus fugit*" = he has a pair. "*Carpe diem*" = two pair. "*E pluribus unum*" = he's bluffing.
  - Pratt's Latin is wrong ("*Carpe per diem*"), which is fine, because the code is the phrase, not
    the Latin.
- **Clutterbuck-Hale's tells:** he adjusts his cufflinks on a strong hand. He also watches for Cash's
  tells, and finds none.

> **CLUTTERBUCK-HALE:** *(after the second hand, puzzled)* You don't have a tell. Every man at this table has had a tell. You've none.
> **CASH:** I had nine. A woman on a flatboat counted. *(beat)* I've stopped hiding them. Turns out they were all one tell.
> **CLUTTERBUCK-HALE:** Which one?
> **CASH:** This one. *(He sits exactly as he is: straight-backed, elbows in, the cup held correctly.)*

### 5. The ablative
**[Between the third and final hands. Clutterbuck-Hale pushes his whole document case onto the table:
eleven farm notes. He leans back.]**

> **CLUTTERBUCK-HALE:** All of them. Eleven farms. Against your marker, sir. Your *name*, on a slip, for whatever sum I care to write on it later.
> **PRATT:** *(rising grandly, to the room, before Cash can speak)* Gentlemen! As Caesar said, crossing the river: *alea iacta*, Esther.

**[A beat. The whole table looks at Cash. Every instinct he has, every tutor, every year, rises up his
throat. "*Est*. Alea iacta *est*. The die is cast. There is no Esther." Pratt is standing very still.
Pratt knows. Pratt has always known Cash knows.]**

```choice
id: ch6_the_genuine_article.esther
prompt: "PRATT: Alea iacta, Esther. (The whole table looks at Cash.)"
witnesses: [chr_pratt]
timer_s: 4
default: a
options:
  - key: a
    label: "Correct him."
    tag: refined
    line: "CASH: (before he can stop himself) Est. Alea iacta est. (beat) There's no Esther."
    reply:
      - "CLUTTERBUCK-HALE: (laughing, to Pratt) Corrected by your own employer! Ha!"
      - "PRATT: (sitting down slowly, smiling with his mouth) Quite right. Quite right, sir. Of course."
      - "(Pratt says nothing else for the rest of the hand.)"
    effects: {trust: -2, loyalty: {chr_pratt: -2}, flags_set: [corrected_pratt_aboard]}
  - key: b
    label: "Let Esther stand."
    tag: kind
    line: "(CASH raises his glass to Pratt.) CASH: To Esther."
    reply:
      - "CLUTTERBUCK-HALE: (confused, raising his glass) ...To Esther?"
      - "SKEEL: (the dealer's first and only word all night, raising his own) Esther."
      - "PRATT: (very quietly, not looking at Cash) Thank you."
    effects: {trust: 3, loyalty: {chr_pratt: 2}, flags_set: [esther_stands]}
  - key: c
    label: "Correct him. Kindly."
    tag: half_truth
    line: "CASH: (warmly, to the table) My secretary's having a joke on me. The phrase is 'alea iacta est'. He knows that. He taught me it."
    reply:
      - "PRATT: (staring at him) I— (recovering) I did. I did teach him that. Years ago. He was a slow boy."
      - "CLUTTERBUCK-HALE: (impressed) A secretary who taught a Harrowgate Latin!"
      - "PRATT: (under his breath, overwhelmed) Volume one. A to M."
    effects: {trust: 2, loyalty: {chr_pratt: 2}, flags_set: [credited_pratt_latin]}
```

### 6. The final hand
```choice
id: ch6_the_genuine_article.final_hand
prompt: "(Eleven farm notes against your name on a slip. Pratt can read his hand off the window.)"
witnesses: [chr_pratt]
options:
  - key: a
    label: "Play it straight."
    tag: kind
    line: "CASH: (quietly, to Pratt, without turning) No signals this hand, Doctor."
    reply:
      - "PRATT: (aside) You'll lose eleven farms on principle."
      - "CASH: I'll lose them honestly. That's never once happened to a farm in my family's hands."
    effects: {honor: 3, flags_set: [final_hand_honest]}
  - key: b
    label: "Take Pratt's signals."
    tag: rough
    line: "CASH: (adjusting his cuff, which is the signal for Pratt to start) Deal."
    reply:
      - "PRATT: (rising to fetch a brandy, passing the window) Carpe per diem."
      - "(CASH draws two. Wins. Clutterbuck-Hale never knows.)"
    effects: {honor: -3, flags_set: [final_hand_cheated]}
```
- **Honest:** the hand is a real minigame. Win: the eleven notes. Lose: Clutterbuck-Hale holds Cash's
  signed marker (flag `clutterbuck_holds_marker`: in Chapter 7 he appears at the Grand Terminus Convention
  lobby with the slip, "for the sum of one railroad", and has to be dealt with in a side scene).
  Losing still continues the mission; Pratt's eleven notes are gone, but Part 5 still happens.
- **Cheated:** guaranteed win.

---

## Part 5: The other tell

**[As the notes change hands, ERMENGARDE'S maid comes down the stairs with an empty basket and a
returned pigeon, which carries a reply. Or, if every pigeon was intercepted, one of Clutterbuck-Hale's
grey-coated guards simply looks at Cash's tin cup, which Cash has picked up from the bar, little
finger out.]**

> **IRONSIDE GUARD:** *(slowly)* Little finger out. *(drawing)* Mr. Coldwell said little finger out.
> **CLUTTERBUCK-HALE:** *(clutching his document case, aghast)* My guards are *Ironside*? I rented them from a *catalogue*!

### 7. The salon fight
- **Arena:** the Grand Salon. Card tables flip into cover (`[FLIP]`, takes 0.6 s, the table then
  stops pistol rounds but not rifle). The chandelier hangs over the roulette wheel: shoot its chain
  (FOCUS helps) and it comes down on whoever is under it ("sent to bed", plus a shower of crystal).
  The bar mirror shatters and reveals the shooters behind you. The string trio keeps playing.
- **Ironside count:** 2 guards, plus one squad (4) per unintercepted true pigeon, arriving by launch
  at the stern after 45 s.
- **Pratt** fights with a derringer and a dictionary (volume one, 2.4 kg, melee). He is not good at
  it. He is very brave.
- **Escape:** through the back stairs (if the coat girl was tipped) or across the open promenade deck
  (exposed) to the paddle-wheel housing; jump to Ophelia's pirogues below.
- Barks:
  - **PRATT:** *(clubbing a man with the dictionary)* "A! To! M!" / "*Veni, vidi, VAMOOSE!*"
  - **PRATT:** "I've been shot at as a bishop, Cash. Never as a secretary. It's very undignified. I love it."
  - **CAPTAIN FAIRCLOUGH:** "Not the chandelier! It was a WEDDING GIFT!" / *(after it falls)* "...It was an *unhappy* wedding."
  - **CLUTTERBUCK-HALE:** *(under a table, clutching his empty document case)* "I want my farms back! I've only had them since March!"
  - **ERMENGARDE:** *(not taking cover, writing)* "'Shots fired. Heir *ducks beautifully*.'"
  - **IRONSIDE:** "Which one's the heir?" / "The one who's ducking beautifully!"
- **Fontcourt in FOCUS** (one scripted line, first use in the salon): "A crowded room is merely a
  slow fencing hall, young master. Mind the crystal."

---

## Part 6: The flatboat

**[Ophelia's pirogues pull away into the dark as the *Gilt Edge*'s lights swing behind them. On the
card barge, round the still, Pratt opens the document case on Ophelia's table: eleven farm notes, plus
$1,100 in banknotes that Clutterbuck-Hale had in the lid "for tips".]**

> **OPHELIA:** *(counting the banknotes with one thumb)* Eleven hundred. My cut's two. Boats ain't free and neither am I.
> **PRATT:** *(looking at the notes, not the money)* Eleven farms, Cash. The Pettibones. The Okonjos. Widow Harlan's place. I know some of these names. *(beat)* The Captain would want the money. Step Eleven needs money.

```choice
id: ch6_the_genuine_article.notes
prompt: "(Eleven farm notes. Nine hundred dollars after Ophelia's cut. Pratt is watching.)"
witnesses: [chr_pratt]
condition: "not has_flag(clutterbuck_holds_marker)"
options:
  - key: a
    label: "Burn the notes."
    tag: kind
    line: "(CASH feeds the eleven notes into Ophelia's still fire, one at a time.)"
    reply:
      - "PRATT: You've just burned eleven farms' worth of debt."
      - "CASH: I've burned eleven farms' worth of fear."
      - "OPHELIA: (watching the fire) A Harrowgate burning a Harrowgate mortgage on my boat. I'm gonna tell that one till I die."
    effects: {honor: 10, trust: 2, flags_set: [farm_notes_burned]}
  - key: b
    label: "Give Pratt everything."
    tag: half_truth
    line: "CASH: It's your con, Doctor. The money's the gang's. The notes are yours. You decide."
    reply:
      - "PRATT: (stunned) Nobody has ever let me decide anything that mattered."
      - "PRATT: (after a long time, putting the notes in his coat) I'll take them to the Captain. She'll know which farms. Step Twelve can be giving things back. (beat) We're on Step Eleven. She'll have to skip."
    effects: {trust: 3, loyalty: {chr_pratt: 2}, money_usd: 0, flags_set: [farm_notes_to_captain]}
  - key: c
    label: "Sell them back."
    tag: rough
    line: "CASH: We sell the notes back to Clutterbuck-Hale at full value. The gang needs it more than he does."
    reply:
      - "PRATT: (slowly) That's a sound business decision."
      - "CASH: It is."
      - "PRATT: (closing the case) That's the most Harrowgate thing you've ever said, Cash. (beat) I'm not saying it's wrong. I'm saying I noticed."
    effects: {honor: -5, trust: -1, flags_set: [farm_notes_sold, tried_to_buy_pratt]}
```
- If `clutterbuck_holds_marker`, skip this choice; the $900 goes to the gang through Pratt, Trust +1.
- In every branch the $900 in banknotes goes to the gang via Pratt (`gang_funds_from_pratt`), except
  option c, which adds $2,000 from the sale and is counted toward `bought_count` (the gang will hear
  where it came from).

### 8. Lessons
**[Later. The fire is low. Ophelia's asleep sitting up. Pratt has volume one of the dictionary open on
his knee, with a bullet hole through it at "Ablative".]**

> **PRATT:** It stopped a bullet. Volume one. At "ablative". *(He puts his finger through the hole.)* Of all the words.
> **CASH:** It's the case of separation. *Ab*. Away from.
> **PRATT:** *(not looking up)* Teach me it. Properly. Not in front of anyone. *(beat)* I'll still say it wrong in public. It's protective. A man who's wrong on purpose can't be caught being wrong.
> **CASH:** I know.
> **PRATT:** *(looking up, finally)* Yes. You'd know that better than anybody alive, wouldn't you.

- If `intheknow_pratt`: "Same time Tuesday, then. We were on the subjunctive. I hate the subjunctive.
  It's all *wishing*."
- If `corrected_pratt_aboard`: Pratt's line is colder: "Teach me it. Since you'll correct me anyway, I
  may as well be right when you do." Trust unchanged; loyalty does not recover until `ch6_the_vote`.

**[Pratt goes to the pirogue at dawn with the money and, depending on the choice, the notes. Before he
poles off, one more line.]**

> **PRATT:** Ophelia says Captain Fairclough would sell anything to anyone. So I bought something. *(He tosses Cash a folded timetable.)* The *Prosperity*'s moorings for the week. Fairclough had it pinned behind the bar. *Quid pro quo.* *(beat)* Did I say that right?
> **CASH:** You said it perfectly.
> **PRATT:** *(poling away, disappointed)* Damn.

**Mission complete.** `ch6_the_prosperity` unlocks.

---

## Fail conditions
| Trigger | Result |
|---|---|
| Ermengarde's meter fills completely | Not a fail: all remaining pigeons fly with true notes. Part 5 is very hard. |
| Cash is downed in the salon | Fail, restart at Objective 7 (checkpoint keeps the card result and forgeries). |
| Pratt is downed | Fail: "Doctor Pratt, LL.D., has been knocked flat. He'd like it noted he was brave." Restart at Objective 7. |
| Captain Fairclough, Ermengarde, Skeel or the coat girl killed | Fail (civilian rule). |

## Optional and ambient lines
- **SKEEL** (dealer) says exactly one word all mission ("Esther") if option b; otherwise nothing.
  Players who search for more will find in his tip jar a card: *I DEALT ON THE PROSPERITY FOR SIX YEARS
  WITH O.G. SHE STILL OWES ME A DOLLAR.* (Ophelia, if shown: "...He knows what he did.")
- **CAPTAIN FAIRCLOUGH** (bar, before the fight): "We haven't left the moorings since '84. Insurance. The boat floats beautifully. It just doesn't do anything else."
- **CLUTTERBUCK-HALE** (between hands): "I don't farm, of course. I own farms. Farming's what the farm does."
- **ERMENGARDE** (if approached twice): "I've been covering your family for thirty years, Mr. Harrowgate. You are the first one who's ever been *news*."
- **Bottomfeeder** (flatboat): "Saw the chandelier come down from the water. Looked like a cake falling off a shelf. Best thing I seen all year."

## Trust / honor
| Event | Trust | Honor |
|---|---|---|
| Pitch: why me / full name / margrave | +2 / 0 / 0 | 0 / +1 / 0 |
| Ermengarde: blame Pratt / weather / true story | | 0 / 0 / +2 |
| Esther: correct / let stand / credit Pratt | -2 / +3 / +2 | |
| Final hand: honest / cheat | | +3 / -3 |
| Notes: burn / to Pratt / sell back | +2 / +3 / -1 | +10 / 0 / -5 |
| Gang funds delivered by Pratt | +1 if marker lost, otherwise included above | |

## Rewards
- Gang funds +$900 (via Pratt; or +$2,900 if notes sold back).
- Cash personally: nothing. He tipped his dollar to the coat girl. (Systems: the coat girl's tip is
  remembered; she leaves him a dollar in his saddlebag in Chapter 7 with a note: "Change.")
- Collectible: *Terminus Clarion* society page, next week ("HEIR DISCUSSES HUMIDITY" or "HEIR HAS GONE
  TO FAT" or "DEFROCKED PROFESSOR SIGHTED ON THE MUDCAT"), depending on Part 3.
- Volume one of Pratt's encyclopaedia, with a bullet hole at "Ablative" (Pratt keeps it; it becomes a
  prop at his Chapter 7 camp spot).
- Flags: `farm_notes_burned` / `farm_notes_to_captain` (the Captain's Step Twelve speech in
  `ch6_the_vote` gets a line: "Step Twelve. Already started, apparently. Without me. By a *forger*.");
  `esther_stands` (in Chapter 7, at roll call, Pratt is in the gallery and whispers "Alea iacta,
  Esther" as Cash stands up; Cash says "Esther" back); `clutterbuck_holds_marker` (Ch7 side scene).

## Notes for builders
- **Card minigame** is Tell Brag, shared with `ch6_bottomfeeders` (Ophelia's game), dealt straight here (Skeel reads no tells). Add the partner-signal layer
  (a Latin phrase in a subtitle colour reserved for Pratt) and the reflection-cheat read. The player
  should be able to win honestly at a reasonable rate (target 55% for an attentive player).
- **Ermengarde's attention meter** is a single-NPC detection meter, separate from the wanted system.
  Pigeons are physical: a player can shoot one off the coop (honor -1; Pratt: "*Columba livia*! She
  was only doing her job!"; it still counts as intercepted).
- The **chandelier** should be a physics object: chain constraint, mass 400 kg, breaks on 3 pistol
  hits or 1 rifle hit to the chain link.
- `intheknow_pratt` is this file's name for "Pratt became In the Know via Hard Questions"; map it to whatever flag the systems team uses for per-member In the Know.
- Ironside reaction to "little finger out" uses the existing Chapter 6 Ironside description of Cash
  (Coldwell's orders). Keep that phrase consistent with `ch6_crossing_fee` and `ch6_a_rolling_boil`
  ("holds his gun like a teacup / soup ladle / cup funny").

## New named characters (first appear here)

| id | Name | Role | Region / location | Voice note | First appears |
|---|---|---|---|---|---|
| `chr_jolyon` | Captain Jolyon Fairclough | owner-captain of the *Gilt Edge* | Mudcat Bayou / the *Gilt Edge* | a navigator turned restaurateur; grovels to Harrowgates; mourns his chandelier | `ch6_the_genuine_article` |
| `chr_aldridge` | Mr. Aldridge Clutterbuck-Hale | Grand Terminus land speculator buying seized farm notes | Mudcat Bayou / the *Gilt Edge* (may recur in Grand Terminus) | handsome, tanned, cheerful about foreclosures; "Farming's what the farm does." | `ch6_the_genuine_article` |
| `chr_ermengarde` | Lady Ermengarde Mumford-Lisk | *Terminus Clarion* society columnist, sends carrier pigeons | Mudcat Bayou / the *Gilt Edge* (Grand Terminus based) | writes while you talk; finds everything "divine"; secretly decent | `ch6_the_genuine_article` |
| `chr_ruel` | Mr. Ruel Skeel | high-table dealer on the *Gilt Edge*, ex-*Prosperity* | Mudcat Bayou / the *Gilt Edge* | silent; one word in the whole game ("Esther") | `ch6_the_genuine_article` |
