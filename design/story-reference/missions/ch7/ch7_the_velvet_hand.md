# ch7_the_velvet_hand: The Velvet Hand

| Field | Value |
|---|---|
| Chapter | 7, mission 2 |
| Giver | Madame Séverine Lisle |
| Start | the Velvet Hand's base, the shuttered Imperial Opera House (stage door, Chandlery Lane) |
| Prerequisites | `ch7_the_big_city` |
| Unlocks | `ch7_mother` (once `ch7_measured` is also complete); the Opera House becomes the gang's city hideout |
| Gang present | the Captain, Pratt, Dee, Lettie (rooftop), Goldie, Hob (with the horses), Nell (getaway carriage), Pip (runner) |
| Teaches | **social heist**: a distraction meter (**Spectacle**) run by the player while an NPC crew works a parallel objective; reading a crowded room; Habit Checks used *on purpose* |
| Length | 20 to 28 minutes |
| Reason to exist | Gets the gang Convention passes, and gives Cash his first mission where being the Harrowgate heir is the weapon instead of the secret. |
| Best laugh | BUNNY: "Harrowgate! Haven't seen you since school. You look *awful*." CASH: "Thank you." |

## State on entry
Cover is retired; Trust and honor apply. Habit Checks in this mission are inverted: the room expects
the heir, so **refined** actions raise Spectacle and **rough** ones raise it more, but differently
(see Part 3). Flags read: `captain_spyglass_stolen`, `juniper_hired`, `revolver_crest_restored`.

## Location: the Imperial Opera House
Shut since the chandelier went missing during Act Two in the spring. The Velvet Hand use the stage as
a planning table: painted flats from a production of a shipwreck opera, re-hung to show the Railway
Club's floor plan. The chandelier is in the orchestra pit, under a dust sheet. Nobody mentions it.

## Location: the Railway Club
Grand Boulevard. Marble hall, the hall porter's lodge, the Long Dining Room (the Harrowgate chair in the
bay window), the members' lounge (club safe, wager book), the kitchens below with a dumbwaiter, and
the service yard on Chandlery Lane.

---

## Part 1: The stage door

**[Night. The stage door on Chandlery Lane. A small brass plate: *NO ADMITTANCE. NO, NOT EVEN YOU.*
JUNIPER opens it before anyone knocks.]**

*(If `captain_spyglass_stolen`: SÉVERINE meets them in the wings and hands the Captain her spyglass,
gleaming. "Juniper polished it. She's very sorry. She's not sorry, she's fourteen, but she polished
it." CAPTAIN: "...It's never been this clean." SÉVERINE: "Few things in your life have, darling.")*

**[The stage. Lamps along the footlights. Painted flats of a ship's deck, overpainted in chalk with
the Club's rooms. Around a trestle table: SÉVERINE; ACHILLE MORNAY, the Hand's forger, elderly,
ink to the elbows, a jeweller's loupe on a ribbon; and LYSANDER CROFT, a broad, beautiful man in
evening dress who cracks safes and was once a tenor.]**

> **SÉVERINE:** The Grand Continental Railway Convention admits delegates on a silver pass. Watermarked, sealed, numbered, signed by the Convention Committee, which meets at the Railway Club. Tonight is the Founders' Dinner. The passes sleep in the members' lounge safe until the speeches are over.
> **ACHILLE:** I need one genuine pass for a quarter of an hour. Then I can make you twenty that are better than the real thing. *(sniffs)* The real thing has a spelling mistake.
> **CASH:** "Continental."
> **ACHILLE:** *(delighted, to Séverine)* He's *seen* it.
> **CASH:** I was nine. I corrected it in pencil. They had me write a letter of apology to the printer.
> **LYSANDER:** The safe is a Linden & Hale three-wheel. It sings. *(he hums a low note)* I'll need eleven minutes with it, and a dining room that is looking anywhere but the lounge door.
> **SÉVERINE:** Which is where you come in. *(to Cash)* You walk through the front door as yourself. The prodigal heir, back in town for the Convention, slightly the worse for drink. Every man in that room will want to shake your hand, tell you he knew your father, and ask if it's true about the outlaws.
> **CASH:** Is that the plan? I go in and be *me*?
> **SÉVERINE:** Darling. It's the hardest disguise in the city. Nobody's managed it for six years.

> **CAPTAIN:** *(arms folded, studying the chalk plan)* And my people?
> **SÉVERINE:** Your cook in the kitchen. Your scholar as a guest. Your rifle on the roof across the street. Your driver in the lane. Your boy runs messages.
> **DEE:** The Club kitchen. *(beat)* Who's the chef?
> **SÉVERINE:** Bastien Ferrand.
> **DEE:** *(very slowly taking off her apron, then putting it back on)* I'll go.
> **GOLDIE:** And me?
> **SÉVERINE:** You will stay very close to me, Miss Pike, and you will bring nothing that goes bang.
> **GOLDIE:** *(producing one very small stick of dynamite)* Not even an emergency one?
> **CAPTAIN:** Marigold.
> **GOLDIE:** *(putting it away)* It's for emergencies. Which this isn't. Which is fine.
> **PRATT:** And I am to be a guest! What manner of guest?

```choice
id: ch7_the_velvet_hand.pratt_cover
prompt: "PRATT: What manner of guest? I can be anybody. I have read about most of them."
witnesses: [chr_captain, chr_pratt, chr_dee, chr_goldie]
options:
  - key: a
    label: "A professor."
    line: "CASH: A professor. Visiting from back east. Classics."
    reply:
      - "PRATT: (a long, emotional pause) A professor. (beat) Of Latin."
      - "CASH: Don't speak any."
      - "PRATT: I shall speak almost none. Ex nihilo, nihil vamoose."
    effects: {loyalty: {chr_pratt: 2}, flags_set: [pratt_professor]}
  - key: b
    label: "My cousin from abroad."
    line: "CASH: My cousin. From the continent. Doesn't speak much English."
    reply:
      - "PRATT: (thrilled) A Harrowgate! For one night only!"
      - "CAPTAIN: (dry) Don't get used to it. It doesn't suit anybody."
      - "PRATT: (practising) Bonjour. Guten tag. Carpe per diem."
    effects: {trust: 1, flags_set: [pratt_cousin]}
  - key: c
    label: "Let him choose."
    line: "CASH: You choose, Pratt."
    reply:
      - "PRATT: Then I shall be a Duke. Of somewhere after M. Nobody can check after M."
      - "SÉVERINE: (to Achille) Make him a card. 'The Duke of Nought.'"
      - "PRATT: Of WHAT?"
      - "SÉVERINE: It's a very old title."
    effects: {flags_set: [pratt_duke]}
```

> **CAPTAIN:** *(to Cash, privately, at the edge of the stage)* You sure about this, son? Going in there as them?
> **CASH:** I'm not going in as them. I'm going in as me, being them. It's different.
> **CAPTAIN:** Is it?
> **CASH:** I'll tell you when I come out.
> **CAPTAIN:** Step Twelve, part two.
> **CASH:** How many parts are there?
> **CAPTAIN:** As many as it takes. *(beat)* Don't drink anything real.

---

## Part 2: The front door

**[The Railway Club. Gaslight, marble, a portrait of the Old Man of the Rails in the hall glaring down
at everyone. The hall porter, SEPTIMUS FOTHERGILL, eighty, in a waistcoat older than the Territory,
rises from his lodge as Cash enters. He has not been surprised by anything since 1858. He is
surprised now.]**

> **FOTHERGILL:** Mr. Harrowgate.
> **CASH:** Fothergill.
> **FOTHERGILL:** Good evening, sir. *(consulting a ledger without needing to)* Your dues are in arrears since the autumn of eighty-seven. Eleven hundred and forty dollars. And a pheasant.
> **CASH:** A pheasant.
> **FOTHERGILL:** Every member contributes one bird at the October dinner, sir. You owe six. I have rounded down, out of respect for your late father, whom I admired, and for the pheasants.

[HABIT CHECK: sign for the dues on account with the family's name / pay him in cash from your own pocket | refined: Spectacle +10, Fothergill: "Very good, sir. On the account. As it always was." / rough: Spectacle +15, Trust +1; Cash empties his pockets onto the lodge counter: three dollars, a cartridge, a horseshoe nail and a boiled sweet. Fothergill, gravely, takes the boiled sweet. "On account of the pheasant, sir."]

> **FOTHERGILL:** The Founders' Dinner is in the Long Dining Room. The Committee is present. Mr. Brassington, Colonel Fitzwalter-Vane, Lady Pennywhistle and party. *(beat)* Shall I announce you?
> **CASH:** *(a breath)* Yes.
> **FOTHERGILL:** *(opening the double doors and, for the first time in six years, saying it all the way through)* Mister Cornelius Phineas Harrowgate. The Fourth.

**[Eighty men and women in evening dress turn round. A fork drops. Somewhere a string trio stops
mid-bar. Then the room roars.]**

---

## Part 3: The Spectacle

### 1. Mechanic: Spectacle
- A meter (a little gilt opera-glass icon) measures how much of the Long Dining Room is watching
  Cash. It drains steadily. Above 40%, the lounge door is unwatched and **Lysander's progress**
  advances (shown as a faint tenor line the player can hear through the wall, rising in pitch as each
  wheel falls). Below 40%, a waiter or member drifts toward the lounge and progress pauses. At 0%, a
  member opens the lounge door: scripted catch, Séverine improvises once ("Oh! We were looking for the
  powder room. All of us. As a group."); a second time is a mission fail.
- Lysander needs **11 minutes of progress** (about 13 to 16 minutes of real play).
- **Spectacle actions** (context prompts around the room; each has a cooldown):
  - **Greet a member** (short dialogue; members below). +10 to +20.
  - **Toast** (choice below; once). +25.
  - **Sit in the Harrowgate chair** (in the bay window; once). +30, and the whole room applauds.
  - **Order something** from a waiter (the menu is a Habit Check; see below). +10.
  - **Break something** (a glass, a decanter; costs money, raises Spectacle, Cash murmurs the price:
    "Forty." "Ninety." "That one was from Venice. Three hundred."). +15 each, max three.
  - **Hum the Harrowgate Quadrille** at the trio until they play it. +20. Several old members dance.
- Going too far (drawing a weapon, starting a fight) ends the meter and calls the Club's stewards:
  mission fail, retry from the front door.

### 2. The Committee (greet prompts)
**MR. BRASSINGTON** *(Board, money):*
> **BRASSINGTON:** Cornelius! You're *back*! Do you know what your absence has done to the share price? Nothing! Absolutely nothing! Which is *worse*!
> **CASH:** How's the dividend, Mr. Brassington?
> **BRASSINGTON:** *(hand on heart)* A dividend is a love letter, my boy. Mine's been returned unopened since June.

**COLONEL FITZWALTER-VANE** *(Board, moustache):*
> **COLONEL:** Harrowgate. You've been in the field, I hear. Outlaws. Saddle sores. I know the life. I have commanded men.
> **CASH:** Which men, Colonel?
> **COLONEL:** *(stroking the moustache for a long time)* Several.

**LADY PENNYWHISTLE** *(Board, pugs; three pugs at her feet, one in her lap):*
> **LADY PENNYWHISTLE:** Mr. Harrowgate, would you hold Tristram? *(beat)* No, wait, that's not Tristram. That's a *napkin*. Where is Tristram?
**[A pug under the table is eating Brassington's lobster. This is Tristram.]**
> **LADY PENNYWHISTLE:** Tristram! *(to Cash)* You look tired, dear. Tristram looks tired. Everyone looks tired. Railroads are very tiring if you think about them, which I try not to.

[HABIT CHECK: when Lady Pennywhistle sits, rise from your chair / stay seated and wave a fork at her | refined: Spectacle +10, she beams; "Somebody brought you up." / rough: Spectacle +20, three old members gasp audibly, one faints into a soufflé, Spectacle bonus doubles for 10 s]

### 3. The menu (Habit Check)
**[A WAITER offers the bill of fare. It is in French. Every dish is a dish Cash ate as a child.]**

[HABIT CHECK: order in flawless French, with the vintage / point at something and say "That. And a beer." | refined: Spectacle +10; the sommelier weeps with relief / rough: Spectacle +15; the waiter, faintly: "...a *beer*, sir?" "In a glass." "We have glasses, sir." "Then you'll be fine."]

### 4. The schoolfriend
**[Once Spectacle has been above 40% for three minutes, a pink, round, enormously cheerful man
barrels across the room with his napkin still tucked in: PERCIVAL "BUNNY" HARGREAVE-TOLLEY,
thirty, heir to a canal company, Cash's roommate at school.]**

> **BUNNY:** HARROWGATE! *(seizing his hand with both of his)* Haven't seen you since school. You look *awful*.
> **CASH:** Thank you.
> **BUNNY:** No, I mean it. Marvellous. Weatherbeaten. You look like a painting of a man who's been somewhere. *(lowering his voice not at all)* Is it true? The papers say you've been riding with *train robbers*. The papers say you're *wanted*. The *Clarion* had a drawing. It looked like a potato in a hat.
> **CASH:** That's an old drawing.
> **BUNNY:** *(breathless)* So is it *true*? Are you really an outlaw now?

```choice
id: ch7_the_velvet_hand.bunny
prompt: "BUNNY: So is it true? Are you really an outlaw now?"
witnesses: [chr_pratt]
timer_s: 8
default: c
options:
  - key: a
    label: "Prove it."
    tag: rough
    line: "CASH: (drawing his revolver, very calm, very quiet) Watch, wallet and cufflinks, Bunny. On the tablecloth."
    reply:
      - "BUNNY: (in absolute rapture, emptying his pockets) Oh my GOD. Oh my GOD. Is this happening? Everyone! I'm being ROBBED! By HARROWGATE!"
      - "(The entire Long Dining Room rises to watch. Somebody starts a round of applause. Two members begin emptying their own pockets onto their own tablecloths, hopefully.)"
      - "COLONEL: (to nobody) Now that is how you command men."
      - "CASH: (holstering, pocketing Bunny's watch) Thank you for your custom."
      - "BUNNY: (wiping his eyes) Best night of my life. I'm going to dine out on this until I die."
    effects: {honor: -2, money_usd: 85, flags_set: [robbed_bunny, spectacle_max]}
  - key: b
    label: "No. It's all lies."
    line: "CASH: No. The papers exaggerate. I've been travelling. Horses, mostly."
    reply:
      - "BUNNY: (crestfallen, then rallying) Oh. Well. Horses are very nice. (beat) Bit of a let-down, old man. I'd told everyone."
      - "PRATT: (passing behind them, as whichever guest he is) It's true, I'm afraid. He's terribly respectable. He has a library card."
      - "BUNNY: (aghast) A library card."
    effects: {flags_set: [denied_to_bunny]}
  - key: c
    label: "Only on weekdays."
    line: "CASH: Only on weekdays, Bunny."
    reply:
      - "BUNNY: (a beat, then a huge laugh) Weekdays! Ha! And on Sundays?"
      - "CASH: On Sundays I rest. Like the railroad."
      - "BUNNY: The railroad doesn't rest on Sundays."
      - "CASH: (gently) No. It doesn't."
      - "BUNNY: (not really getting it, but liking it) I'm going to say that at the canal board. 'Only on weekdays.' They'll think I'm terribly dangerous."
    effects: {trust: 1, flags_set: [weekdays_line]}
```
- `robbed_bunny` instantly maxes Spectacle and holds it for 90 s: nobody in the room is looking at
  anything else. Bunny follows Cash around for the rest of the mission asking to be robbed again.
- In every branch Bunny ends with: "Come to the Convention, Harrowgate. Do. It'll be so dull
  otherwise. We'll sit together. I'll sneak you a sandwich." *(Bunny is in the Convention hall in
  `ch7_roll_call` and waves.)*

### 5. The toast
**[Mr. Brassington taps a glass. The room calls for the heir to say a few words.]**

```choice
id: ch7_the_velvet_hand.toast
prompt: "BRASSINGTON: A toast! A toast from the heir!"
witnesses: [chr_pratt]
options:
  - key: a
    label: "To my father."
    line: "CASH: To Cornelius Harrowgate the Third. Who knew the name of every man who laid his track. (beat) I didn't know that until this year."
    reply:
      - "(Silence. Then, slowly, the whole room stands and drinks. Several old members are moved. FOTHERGILL, at the door, bows his head.)"
      - "BRASSINGTON: (quietly, for once) He did, you know. Used to drive us mad. Names."
    effects: {honor: 3, flags_set: [toast_father]}
  - key: b
    label: "To the Grim Particulars."
    tag: rough
    line: "CASH: To the Grim Particulars. Who've robbed most of the people in this room. And will again."
    reply:
      - "(A delighted gasp. The room drinks to it, roaring, because it's the Founders' Dinner and they'd drink to anything.)"
      - "LADY PENNYWHISTLE: (to Tristram) Are we the grim particulars, darling? (Tristram sneezes.) He says yes."
      - "(On the roof across the street, LETTIE, watching through the scope, lowers the rifle for a second and grins.)"
    effects: {trust: 3, flags_set: [toast_gang]}
  - key: c
    label: "In Latin."
    tag: refined
    line: "CASH: (raising the glass, word-perfect) Ad multos annos, et ad mensam proximam."
    reply:
      - "(The room drinks, enchanted, understanding none of it.)"
      - "PRATT: (moved to tears, whispering) 'To many years, and to the next table.' (beat) I understood that. I UNDERSTOOD that."
    effects: {loyalty: {chr_pratt: 2}, flags_set: [toast_latin]}
```

---

## Part 4: The wager book

**[Lysander's tenor line hits its last note through the wall: the third wheel has fallen. Séverine
appears at Cash's elbow, all smiles, holding a silver pass between two fingers like a cigarette.]**

> **SÉVERINE:** *(low)* Achille has it. Ten minutes and it goes back. Keep them happy. *(beat)* And darling. Go and look in the lounge on your way out. There's a book on the table you'll want to see.

**[The members' lounge. Leather, smoke, Lysander closing the safe and humming. On a lectern lies the
Club's wager book, a fat leather volume. It's open at a page headed in copperplate: *Will young
Harrowgate answer the roll? (Proposed: H. Brassington. Odds: 4 to 1 against.)* Below, forty signatures
and sums. Thaddeus Harrowgate has bet a thousand dollars against.]**

> **LYSANDER:** *(snapping his case shut)* Your uncle bets like he's already won. It's very bad form. I've never liked men who bet on certainties. They don't enjoy it.

```choice
id: ch7_the_velvet_hand.wager
prompt: "The wager book. Will young Harrowgate answer the roll? 4 to 1 against."
witnesses: []
options:
  - key: a
    label: "Bet on yourself."
    line: "(CASH dips the pen and writes: 'C.P. Harrowgate IV. For. One hundred dollars.' He has to borrow the hundred from Lysander.)"
    reply:
      - "LYSANDER: (handing over the notes) I'll want it back at four to one, sir."
      - "CASH: If I win, you'll have it."
      - "LYSANDER: And if you lose?"
      - "CASH: Then I won't be in a position to care."
    effects: {flags_set: [bet_on_self]}
  - key: b
    label: "Bet against yourself."
    line: "(CASH writes: 'C. Calloway. Against. Ten dollars. He won't show.')"
    reply:
      - "LYSANDER: (reading it upside down) Hedging. Very sensible. Very sad."
      - "CASH: It's ten dollars. It's the only bet in the book I can afford to lose."
    effects: {flags_set: [bet_against_self]}
  - key: c
    label: "Write 'Present.'"
    line: "(CASH writes one word across the bottom of the page, in his father's handwriting, which is also his: 'Present.')"
    reply:
      - "LYSANDER: (quietly) That's not a wager, sir."
      - "CASH: No. It's a practice."
    effects: {honor: 1, flags_set: [wrote_present]}
```
- `bet_on_self`: if Cash answers "Present" in `ch7_roll_call`, the epilogue pays him $400 from the Club,
  delivered by Fothergill with a pheasant. `bet_against_self` pays $40 in the Walk-Out ending only.
  `wrote_present`: Fothergill finds the page and, in the epilogue, has it framed.

---

## Part 5: The grey coat

**[The hall. A cold draught. Three men in grey coats with iron badges stand at the porter's lodge.
Their leader is hatless, cropped grey hair, a face like a closed gate: LIEUTENANT JORY FLINT,
Ironside Protective Services, Coldwell's second.]**

> **FLINT:** *(to Fothergill)* The heir's here.
> **FOTHERGILL:** The Club does not discuss its members, sir.
> **FLINT:** It's a property matter.
> **FOTHERGILL:** *(not moving)* Then you'll want the tradesmen's entrance. Round the back. Past the bins.

**[PIP, at the lounge window, frantic, mouthing: GREY COATS. Spectacle drops to zero, it doesn't matter
any more: the pass is back in the safe; Achille has his copy. Objective: **Get out without a fight.**]**

### 6. The quiet exit
- Routes out: the **front** (past Flint: suicidal), the **lounge window** (a drop to Chandlery Lane;
  two Ironside men in the lane), or the **kitchen dumbwaiter** (Dee's route).
- **The kitchen.** DEE is at the range with CHEF BASTIEN FERRAND, sixty, enormous, who has spent the
  evening rediscovering that he is afraid of her.
  > **BASTIEN:** *(to Cash)* Monsieur Harrowgate. *(pointing at Dee with a ladle)* This woman served your grandfather's board a soup they did not order in eighteen seventy-nine.
  > **DEE:** They liked it.
  > **BASTIEN:** They *loved* it. That is why she was fired. They wanted it again and there was none. The *recipe* was in her *head*. *(to Cash, accusing)* Do you know what that does to a kitchen?
  > **DEE:** *(opening the dumbwaiter)* Get in.
  > **CASH:** It's for plates.
  > **DEE:** You've been a plate all night. Get in.
- The dumbwaiter drops to the coal cellar; a coal hatch opens onto the service yard where NELL has the
  carriage. Flint's men are at the lane end.

[HABIT CHECK: hold the coal hatch open for Lady Pennywhistle, who has followed Tristram down the cellar steps / leave her | refined: honor +1; she climbs out into the yard with three pugs and says "Thank you, dear. Is this the powder room?" and walks straight past Flint's men, who step aside for her, giving Nell four seconds' cover / rough: no penalty; Lady Pennywhistle is fine, she has been lost in this building since 1871]

- **Ironside barks** (in the yard, searching; no shooting unless the player starts it):
  - "Check the carriages. All of them."
  - "He's a rich boy. He won't climb. Watch the doors."
  - *(at Nell's carriage)* "Whose rig is this?" **NELL:** "Lady Pennywhistle's." **IRONSIDE:** "Why's it got a *getaway* look about it?" **NELL:** "She's a very fast lady."
- If the player is seen: Flint's men chase on foot. **FLINT** *(not shouting; he never shouts)*: "Don't run, Harrowgate. You'll only be tired when we find you." Lose them in the lane (10 s out of sight). No lethal force from Ironside inside the Club yard; they open fire only if the player does (honor -5 for starting it, and a short skirmish).

**[NELL's carriage rolls out of Chandlery Lane at a walk, then a trot, then a speed that makes the
Captain hold on to her hat. Cash, Dee and Pratt pile in. LETTIE drops from a fire escape onto the
roof of the carriage, rifle first.]**

> **NELL:** Two minutes nine from the coal hatch. *(beat)* Lady Pennywhistle cost us four seconds.
> **CASH:** She gave us four.
> **NELL:** Same four. Different direction.

---

## Part 6: The passes

**[The Opera House, after midnight. ACHILLE lays twenty silver passes on the trestle table, each one
still warm from the press. The CAPTAIN picks one up. She reads it. She reads it again.]**

> **CAPTAIN:** *(reading aloud)* "Grand Continental Railway Convention and Exposition. Admit: Delegation of the People's Line. Big Lonesome Branch." *(beat)* That's not a railroad.
> **ACHILLE:** It is on paper. Paper is where most railroads start. *(sniffs)* And I spelled "Continental" correctly. Theirs will look like the forgeries.
> **SÉVERINE:** You're delegates, darling. You'll have seats. Not good seats. Not far from the bishop.
> **CAPTAIN:** *(very quietly, holding the pass with both hands)* The People's Line.
> **DEE:** *(handing her a cup of coffee)* Don't cry on it. Ink runs.
> **CAPTAIN:** I'm not crying. *(beat)* Step Twelve, part three.
> **GANG:** *(not flatly at all, for once)* Step Twelve, part three.
**[The CAPTAIN looks up, startled. It's the first time they've said a Step back to her with any
enthusiasm. She doesn't know what to do with it. She sits down.]**

> **SÉVERINE:** *(to Cash, aside, lighting a thin cigar)* You were very good tonight. You were *them* for two hours and you never forgot who you were.
> **CASH:** Who was I?
> **SÉVERINE:** A thief, darling. A thief who's been to dinner.

**Mission complete.**

---

## Fail conditions
- Spectacle reaches 0% a second time (a member walks into the lounge mid-crack).
- Drawing a weapon in the dining room *outside* the Bunny choice, or starting a fight: Club stewards and
  Ironside are called; retry from Part 2.
- Shooting first in the service yard is not a fail, but sets `club_shootout` (honor -5; the *Clarion*
  headline in the next hub cycle is "HEIR DINES, THEN SHOOTS").

## Optional and ambient lines
- **FOTHERGILL** (if the player lingers in the hall): "Your father sat in that chair by the fire every Thursday from 1859 to June, sir. Nobody has sat in it since. It has been very difficult. People keep trying."
- **MEMBERS** (ambient, dining room): "Is that him?" "It's him." "He's *thin*." / "I hear he robbed his own mother." "I hear she helped." / "Four to one, Archie. I'm in for fifty against." "Have you *seen* his jaw? I'm in for fifty for."
- **STRING TRIO LEADER** (after the Quadrille): "We haven't played that since the christening, sir. The viola wept then too."
- **LYSANDER** (in the lounge, to the safe): "Come on, old girl. You and I both know you want to open. Everyone wants to open for a tenor."
- **LETTIE** (seen through a scope icon in the corner of the screen when Spectacle is high): she raises a hand flat: *steady*. When the Bunny robbery happens, she puts the scope down to laugh.
- **GOLDIE** (to Séverine, all night): "Is this an emergency? Is *this*? What about *now*?"
- **PIP** (runner, delivering a note to Cash at the table): "Message from the roof. Lettie says your collar's crooked. And that she can see you've got a *beer*."

## Cover / honor
Cover is retired; Trust replaces it.

| Event | Trust | Honor |
|---|---|---|
| Pratt's cover: professor / cousin / his choice | 0 / +1 / 0 (Pratt loyalty +2 for professor) | |
| Dues: on account / own pocket | 0 / +1 | |
| Bunny: rob him / deny / weekdays | 0 / 0 / +1 | -2 / 0 / 0 |
| Toast: father / Grim Particulars / Latin | 0 / +3 / 0 | +3 / 0 / 0 |
| Wager: for / against / "Present" | | 0 / 0 / +1 |
| Hold the coal hatch for Lady Pennywhistle | | +1 |
| Starting the yard fight | | -5 |

## Rewards
- 20 forged Convention passes (`item_convention_pass_forged`): required for `ch7_roll_call` routing and
  used by the other Chapter 7 writers as the gang's credentials.
- The Imperial Opera House as the gang's city hideout (camp functions: Dee's stew, Hob's stalls in the
  old scenery dock, the twins' campfire on the stage).
- $85, Bunny's watch and cufflinks (if robbed).
- Collectible: **Railway Club bill of fare** (in French; Cash's annotations in pencil).

## Notes for builders
- Name note: the schoolfriend is **Percival**; Lady Pennywhistle's pug in this scene is **Tristram**, to
  avoid two Percivals. Her eleven pugs otherwise follow characters.md (Lancelot, Gawain, Galahad...).
- Spectacle is a reusable social-heist component (meter + NPC progress track). Keep it data-driven so the
  side-content team can reuse it for other society jobs.
- Lysander's tenor line is the progress bar's audio. It must be audible through the wall at low volume
  and pitch up per wheel (three wheels).
- Flint is introduced here and commands the ambush in `ch7_measured` (his men) and
  `ch7_terminus_by_night` (in person). Voice: never raises it.
