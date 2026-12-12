# ch6_bottomfeeders: The Bottomfeeders

| Field | Value |
|---|---|
| Chapter | 6, mission 3 |
| Giver | Ophelia Gristle |
| Start | Gristle's Reach: the Bottomfeeders' flatboat camp, south-east Mudcat Bayou |
| Prerequisites | `ch6_tea_with_wren` |
| Unlocks | `ch6_the_prosperity` (when Winnie arrives, next evening) |
| Gang present | none. Corny Webb (optional: he can stay at the Landing). |
| Teaches | **Tell Brag**, the card minigame (a five-card draw variant where the dealer reads your tells and you can fake them), **boat gunfight** (fighting from a moving flatboat and skiff; gators as a hazard and, briefly, an ally) |
| Length | 18 to 25 minutes |
| Reason to exist | Cash has nothing left to hide, and a card sharp reads him anyway. He has to beat someone who sees exactly what he is. Then the swamp's own outlaws decide whether he's worth a boat. |
| Best laugh | Ophelia: "I know a rich man's tell. You got about nine." |

## Location: Gristle's Reach
Eleven flatboats lashed together in a wide, slow bend under live oaks: houses, a smokehouse, a chicken
boat, a boat that is only a porch, and the **card barge**, roofed with a stolen riverboat awning
(maroon and gilt, H.T. crest painted over with a catfish). Planks between boats. Lanterns on poles.
Everything moves very slightly all the time.

---

## Opening

**[Dusk. CASH poles skiff three into the bend. A dozen lanterns turn toward him at once. From the
raft, a dozen rifles do the same. A girl of about twelve, barefoot, stands on the nearest flatboat with
a frog gig longer than she is.]**

> **DODIE:** State your business.
> **CASH:** I'd like to see Ophelia Gristle.
> **DODIE:** Everybody'd like to see Ophelia Gristle. She's very handsome. *(beat)* What do you want with her?
> **CASH:** A boat ride.
> **DODIE:** *(calling back)* Aunt Ophelia! Fella wants a ride! He's got a *voice*!

**[On the card barge, under the stolen awning, OPHELIA GRISTLE sits at a round table shuffling a
deck one-handed. Forties, a river-dealer's waistcoat over a man's shirt, a derringer in her
garter that she doesn't hide. Beside her stands TEENY RUDDOCK, two metres and a bit, holding a
lantern and, inexplicably, a kitten.]**

> **OPHELIA:** *(not looking up)* Out here the gators got a union, stranger. You go through them or you go through me.
> **CASH:** I'd prefer you.
> **OPHELIA:** Everybody does. *(She looks up. A long, professional look, head to boots.)* Hm.

---

## Objectives

### 1. Sit at the table
- Board the raft (a plank-walk traversal across three moving flatboats; Dodie follows, gig ready).
  Prompt: `Sit.`

`[HABIT CHECK: refined (wait for the lady to be seated; she is already seated, so he stands behind his chair until she nods) / rough (sit) | 0]`
- If **refined**:
  > **OPHELIA:** *(watching him stand there)* I'm already sitting, sugar. I been sitting since noon.
  > **CASH:** Of course. *(He sits.)*
  > **OPHELIA:** *(laying down one finger on the table)* That's one.
- If **rough**: **OPHELIA:** "Mm." *(She lays down one finger on the table anyway.)* "You sat down like a man who's sat in a lot of nice chairs. That's one."

> **CASH:** One what?
> **OPHELIA:** I dealt cards on the *Prosperity* eight years. Mostly to men who owned railroads, mines, banks, and other men. I know a rich man's tell. *(She shuffles.)* You got about nine.

> **OPHELIA:** You want to get near that boat. Fine. My people know every channel she uses and every deckhand she's fired. We'll carry you. But not for free and not for nothing. You play me. You win, you get a ride. You lose, you leave the horse.
> **CASH:** She's not mine to bet.
> **OPHELIA:** *(eyebrow)* Whose is she?
> **CASH:** Hers.
> **OPHELIA:** *(beat, a small approving smile)* That's two. Rich folks are the only ones who think a horse owns herself. Fine. You lose, you crawfish for me a month. *(She deals.)*

### 2. Tell Brag (card minigame)
**Mechanic (systems owns the exact rules; story requirements):**
- Five-card draw, three rounds of betting per hand, chips are dried beans. Best of five hands; the game
  continues until one player has all the beans or five hands are played.
- **Tells meter:** a row of nine small empty card-shaped slots under Ophelia's portrait. Each time Cash
  does something (scripted, or triggered by player inputs like betting fast, holding cards a certain
  way, or Habit Checks), Ophelia names a tell and a slot fills. While a tell is "read", Ophelia knows
  what it means: when Cash has a strong hand, she folds; when he's weak, she raises.
- **Fake a tell (`[TELL]` button):** once a tell has been read, the player can perform it *on purpose*
  to send a false signal. This is how you beat her. Each tell can be faked once; faked tells are
  marked with a pencil tick. The design intent: the rich man's habits that betray him become, used
  deliberately, the only way to win.
- She cannot be beaten by luck alone across five hands (her AI folds to strong hands once she has read
  four tells). The player must fake at least two tells to win.

**The nine tells** (Ophelia calls each as it fills, in roughly this order; each is a line):
1. *(already counted)* "You sat down like a man who's sat in a lot of nice chairs."
2. *(already counted)* "You think the horse owns herself."
3. **Sorting:** "You sort your cards by suit and then by rank. Poor men sort by hope."
4. **Pardon:** *(when Cash says "pardon?" during a bet; scripted on hand 1)* "'Pardon.' Four."
5. **Canapé:** "You hold your beans like they're little sandwiches somebody's passing round."
6. **Bored:** *(when Cash wins hand 1 or 2)* "You won and you look bored. Only rich men get bored winning. Five."
7. **Napkin:** *(Cash, between hands, folds the edge of the table's oilcloth into a neat triangle without noticing)* "What is that." "...Nothing." "That's a swan, sugar. That's seven." *(She skips six. If called on it: "I'm counting the swan twice. It's a good swan.")*
8. **Standing:** *(Dodie climbs onto the barge; Cash half-rises)* "You stood up for a twelve-year-old with a frog gig. Eight."
9. **Kitty:** *(when the pot is named)* "You called the pot the *cagnotte*. In French. To a woman holding a derringer. That's nine."

**Barks during play:**
- **TEENY** *(holding the kitten, moved, on a good hand)*: "Oh, that's a pretty hand. That's a real pretty hand." *(He weeps a little. He always weeps at a good hand. Ophelia uses this.)*
- **DODIE** *(holding the pot bowl)*: "He's got a face like a closed shop."
- **OPHELIA:** "Raise." / "That's a lie, sugar. I can see it from here. It's wearing a cravat."
- **OPHELIA** *(when a faked tell works)*: "...Huh." / *(second time)*: "You did that on purpose." / *(third)*: "Oh, I *like* you."
- **CASH** *(faking "Bored" while holding nothing)*: *(a long, aristocratic sigh)* "Is it my bet? How tedious."

### 3. The last hand
**[The fifth hand, or whenever the beans are close. The raft goes quiet. TEENY sets the kitten down.
DODIE holds the bean bowl in both hands. OPHELIA lays her cards face down and looks at CASH.]**

> **OPHELIA:** Nine tells. All read. You've been using 'em back at me for an hour. *(beat)* I like you. I'm still going to beat you. Last hand.

```choice
id: ch6_bottomfeeders.last_hand
prompt: "OPHELIA: Last hand."
witnesses: []
options:
  - key: a
    label: "Play it honest."
    tag: kind
    line: "CASH: (putting all ten fingers flat on the table) No tells. No tricks. Just the cards."
    reply:
      - "(They show. OPHELIA wins by one pip: her three nines to his three eights.)"
      - "OPHELIA: (looking at him a long time) You'd have won if you'd lied."
      - "CASH: I've lied for five years. It cost me everyone."
      - "OPHELIA: (sweeping the beans to herself) ...You lose. You still get the ride."
      - "CASH: Why?"
      - "OPHELIA: Because I dealt eight years on that boat to men who never once lost honest. I'd like to see what one does."
    effects: {honor: 5, flags_set: [bottomfeeders_fair]}
  - key: b
    label: "Cheat."
    tag: cruel
    line: "(CASH palms the queen from his cuff, where it has been since hand three. He plays it.)"
    reply:
      - "(He wins. OPHELIA looks at the queen. She looks at his cuff. She looks at him.)"
      - "OPHELIA: That queen was in the deck I dealt to a man named Holloway in 1887. He lost a cotton gin with it."
      - "CASH: It's a popular queen."
      - "OPHELIA: (flat) It's a marked queen. Mine. You won, sugar. You get your ride. (beat) You don't get my people."
    effects: {honor: -5, flags_set: [bottomfeeders_cheated]}
  - key: c
    label: "Fold. Fight her instead."
    tag: rough
    line: "CASH: (folding, standing, taking off his hat) Cards are your game. Let's play one of mine."
    reply:
      - "OPHELIA: (delighted, standing, unbuttoning her waistcoat) Oh, sugar."
      - "TEENY: (handing Dodie the kitten) Should I...?"
      - "OPHELIA: Sit down, Teeny. Gentleman asked me."
      - "(Fistfight on the card barge. See Objective 3b.)"
    effects: {flags_set: [bottomfeeders_brawl]}
    goto: brawl
```

**3b. (label `brawl`) Fistfight on the card barge** (only for option c)
- Standard melee system on a rocking barge (the deck tilts with each heavy hit; falling in = round
  lost). Ophelia fights dirty (bean bowl to the face, a kick to the shin, a tablecloth pulled). Cash
  fights like a boxing pupil (correct stance, terrible footwork on a moving deck).
- Best of three falls. Either result continues.
  - If **Cash wins**: **OPHELIA** *(sitting in the water up to her waist, laughing)*: "Marquess of
    something rules! You *bowed* before you hit me!" Sets `bottomfeeders_fair` (honor +2).
  - If **Ophelia wins**: **OPHELIA** *(standing over him)*: "You lost. You lost fair. You'd be amazed
    how rare that is." Sets `bottomfeeders_fair` (honor +2).

### 4. Ironside on the water
**[As the game ends, a steam whistle in the dark. TEENY points. Three grey launches with lanterns on
their bows round the bend at speed. An IRONSIDE SERGEANT stands in the lead boat with a speaking
trumpet.]**

> **IRONSIDE SERGEANT:** *(through the trumpet)* Gristle! The Superintendent's compliments. This raft is obstructing a navigable channel of Harrowgate Transcontinental.
> **OPHELIA:** *(calling back)* The bayou isn't the H.T.'s!
> **IRONSIDE SERGEANT:** Mr. Harrowgate's surveyors say it is as of Tuesday!
> **OPHELIA:** *(to Cash, low)* Which Mr. Harrowgate?
> **CASH:** *(standing, drawing)* Not this one.

- **Boat gunfight.** Phase 1: defend the raft from the card barge (cover: the bean table flipped, the
  smokehouse, the chicken boat). Three launches circle; each carries five Ironside men and the lead
  launch mounts a swivel gun. Bottomfeeders fight beside Cash (unless `bottomfeeders_cheated`: then
  they take cover and let him do it; Ophelia: "Your ride, sugar. Your fight.").
- Phase 2: two launches cut a flatboat loose (the chicken boat) and drag it downstream with Dodie on
  it. Prompt: `Get Dodie.` Pole skiff three after it (Teeny in the bow with a shotgun, or Corny if
  present) through **Gatorgut Slough**: narrow, full of log-like things that are not logs.
- **Gators:** systemic hazard. Gators attack anything that splashes nearby: men who fall overboard,
  oars, and Ironside launches that ram the banks. A launch that runs aground in the slough is mobbed.
  The player can shoot the water near a launch to draw gators to it (the *Union* mechanic; tooltip:
  *Gators go where the noise is.*).
- Free Dodie: board the chicken boat, fight two Ironside men among very upset chickens, cut the tow
  line. Dodie gigs one man in the boot.

**Barks (fight):**
- **OPHELIA:** "Port side! Teeny, port! No, your other port!"
- **TEENY:** *(firing, then mournfully)* "I don't like shooting. I like cards. Cards don't shoot back."
- **DODIE:** "THAT'S MY CHICKEN BOAT!"
- **CASH:** "Swivel gun, lead launch! Somebody draw it!" / "Reloading!" / "Gator, starboard, he's on our side!"
- **IRONSIDE MAN:** "Which one's the heir?" / "The one who looks like he's never been in a fight!" / "They ALL look like that!"
- **IRONSIDE MAN** *(falling in, near gators)*: "NOT THE WATER! NOT THE WATER!"
- **OPHELIA** *(watching a gator take an Ironside oar)*: "Union rules. They don't cross a picket line."

### 5. Back at the raft
**[The last launch limps off, steaming, one man bailing with his hat. The raft is shot up. The chicken
boat is back. A chicken stands on Teeny's head. DODIE, soaked, climbs out of skiff three.]**

> **DODIE:** *(to Cash, wringing out her hair)* You stood up for me again.
> **CASH:** Habit.
> **DODIE:** *(considering)* Keep it.

**[OPHELIA comes over with a rolled-up oilcloth. She unrolls it on the card table: a hand-drawn plan of
the *Prosperity*, three decks, every door, every crew post, notes in a gambler's tiny hand.]**

> **OPHELIA:** Eight years. I know which stair creaks and which steward drinks. *(She taps the salon.)* Card salon on the main deck. That's where they win the farms. Hand of brag, a mortgage on the table instead of money, Harrowgate Savings and Trust holds the paper, the house always wins. I dealt those hands till the night I let a man from Humble Pie win his deed back. They put me off at the next landing with my cards and my niece.
> **CASH:** Who was the man from Humble Pie?
> **OPHELIA:** Never got his name. He cried. Teeny cried. *(beat)* What are you going to do to that boat?

```choice
id: ch6_bottomfeeders.prosperity_plan
prompt: "OPHELIA: What are you going to do to that boat?"
witnesses: []
options:
  - key: a
    label: "Take one book. Leave."
    line: "CASH: Take one book off it. Quietly. That's all."
    reply:
      - "OPHELIA: One book."
      - "CASH: It's got every farm in it."
      - "OPHELIA: (slowly) Then it's a heavy book. Teeny'll carry you."
    effects: {flags_set: [plan_quiet]}
  - key: b
    label: "Sink it."
    tag: rough
    line: "CASH: Put it on the bottom of the bayou."
    reply:
      - "OPHELIA: (laughing) I like you rich. (beat) Get your book first. Then you can sink anything you want. There's a channel by Bonehead Bar where she draws a foot more than the water."
    effects: {flags_set: [plan_sink_considered]}
  - key: c
    label: "Give it to you."
    tag: kind
    condition: "flag(bottomfeeders_fair)"
    line: "CASH: When this is over, it's yours. The salon. The tables. Deal honest on it."
    reply:
      - "OPHELIA: (very still) You can't give me a boat."
      - "CASH: (looking at the H.T. awning over her head) I might be able to. Eventually. There's an article."
      - "OPHELIA: (a long look) ...Nine tells, sugar. And a tenth. You mean it."
    effects: {honor: 2, flags_set: [promised_ophelia_prosperity]}
```

> **OPHELIA:** Come back when your cousin gets here. Dodie'll fetch you.
> *(If `bottomfeeders_fair`)* **OPHELIA:** And if Ironside comes at you anywhere on this water, you send up a red lantern. The Bottomfeeders don't owe the rich a thing. *(beat)* We owe you a chicken boat.
> *(If `bottomfeeders_cheated`)* **OPHELIA:** You'll get your ride. Don't send up any lanterns.

**Mission complete.** Skiff three is now Cash's (Ophelia buys it from Obadiah outright and "returns
whatever he was holding", so any pawned item comes back too).

---

## Fail conditions
- Cash killed: standard death.
- Dodie's chicken boat reaches **the Gullet** (the main river) before the tow is cut: fail. Restart at
  Objective 4 phase 2. Ophelia on restart: "Again. Faster. With feeling."
- Losing the card game (all beans gone) does not fail: Ophelia offers the ride anyway at the price of
  a month's crawfishing, deferred indefinitely ("I'll bill you"), and the last-hand choice still plays.

## Optional and ambient lines
- **TEENY** *(to the kitten)*: "This is Mister Biscuits. No relation."
- **DODIE** *(after the fight, if Cash lingers)*: "Aunt Ophelia says you were a duke." / "A duke's
  smaller." / "She says you were a smaller duke."
- **BOTTOMFEEDER** *(smokehouse)*: "Catfish, gar, and something that came out of the water by itself.
  Don't ask what. It doesn't know either."
- **OPHELIA** *(if Cash asks about the name)*: "Bottomfeeders? It was what the *Prosperity*'s captain
  called us. We had it painted on the raft. Took the sting out."
- **CORNY** *(if present at the table)*: "I'll sit out, Miss Gristle. I have a tell." **OPHELIA:**
  "What is it?" **CORNY:** "I'm a detective." **OPHELIA:** *(looking at him)* "No, sugar. That's not
  showing at all."

## Cover / honor / Trust

| Event | Trust | Honor |
|---|---|---|
| Last hand: honest / cheat / fight (win or lose) | 0 | +5 / -5 / +2 |
| Promise Ophelia the *Prosperity* | | +2 |
| Freeing Dodie | | +2 |
| Habit Checks (no gang witness) | 0 | |

No Trust movement: nothing here reaches Stiltwater yet. It matters later: `bottomfeeders_fair` brings
the Bottomfeeders to the siege in `ch6_stiltwater`.

## Rewards
- **Skiff three** (owned). Pawned item returned.
- **Prosperity deck plan** (map item; reveals the riverboat's interior on the map in `ch6_the_prosperity`).
- **Tell Brag** playable at Gristle's Reach (repeatable side activity; Ophelia remembers your tells and
  starts the counter at 9).
- Flags: `bottomfeeders_fair` or `bottomfeeders_cheated`; `plan_quiet` / `plan_sink_considered` /
  `promised_ophelia_prosperity`.

## Notes for builders
- The fake-a-tell mechanic is the mission's point: write the tells as data (id, trigger, line, fake
  animation) so side content can add more. Ophelia's AI must visibly react when fooled (a long look,
  then "Huh.").
- Teeny always holds something small and alive. Never a weapon unless the fight starts.
- Gators never kill the player outright in this mission: a gator bite on Cash knocks him into the
  skiff with heavy damage. They are lethal to Ironside NPCs who fall in (cartoon: the man is "pulled
  under" and reappears clinging to a cypress knee, out of the fight).
- `promised_ophelia_prosperity` should pay off in the epilogue (the *Prosperity* as an honest card
  boat) in endings where Cash can grant it; otherwise Ophelia simply has it, "by salvage".

## New named characters (this mission)
| id | Name | Role | Region / location | Voice note | First appears |
|---|---|---|---|---|---|
| `chr_dodie` | Dodie Gristle | Ophelia's niece, raft lookout and pot-keeper, 12 | Mudcat Bayou / Gristle's Reach | blunt, formal challenges ("State your business"), frog gig at all times | `ch6_bottomfeeders` |
| `chr_teeny` | "Teeny" Ruddock | Bottomfeeder muscle, dealer's bodyguard | Mudcat Bayou / Gristle's Reach | enormous, soft-voiced, weeps at good card hands, always holding a small animal | `ch6_bottomfeeders` |
