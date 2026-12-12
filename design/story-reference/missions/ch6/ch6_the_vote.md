# ch6_the_vote: The Second Vote

| Field | Value |
|---|---|
| Chapter | 6, mission 8 |
| Giver | the Captain |
| Start | The boathouse ramp, Stiltwater (the dock burned), sunrise after the siege |
| Prerequisites | `ch6_stiltwater` |
| Unlocks | `ch6_settling_accounts` |
| Gang present | everyone: the Captain, Lettie, Deacon, Pratt, Hob, Dee, Pip, Goldie, Rufus, Amos, Absalom, Nell, Wick, Hen, Corny, Sergeant |
| Teaches | nothing new. The Trust payoff: every line the gang says here reads the Trust meter, the In the Know flags, and what Cash did this chapter. |
| Length | 12 to 18 minutes |
| Reason to exist | The mirror of the Chapter 5 trial. Same fire, same circle, a different man in the middle. The gang chooses him back, or doesn't, and the last Step is set. |
| Best laugh | The Captain: "Step Twelve: we take the rich boy to his party. I can't believe I'm saying Step Twelve." |

**Trust thresholds used in this mission** (read at the start, before choices):
- **High** Trust >= 70. **Middle** 50 to 69. **Low** < 50.
- Members who were **In the Know** before the reveal speak their "In the Know" line regardless of tier.

---

## Opening

**[Sunrise. Smoke lying flat on the lagoon. The boathouse ramp is the only big flat surface left. The
gang drifts down to it in ones and twos with blankets and tin cups. CASH sits at the bottom of the
ramp with his feet nearly in the water. Beside him, two wrapped bowls: Dee's, from Mild Peril, and
Dee's, from the rain.]**

**[CORNY sits on an upturned crate a little way off. His eyes are open. They have been open since Mild
Peril.]**

> **CORNY:** Big day, sir.
> **CASH:** Don't call me sir.
> **CORNY:** *(looking at the gang gathering)* I think today you'll have to let somebody.

---

## Objectives

### 1. The first bowl
- Prompt: `[OPEN]` on the first bowl (greyed out since `ch6_crawdad_landing`; now available). This is
  optional but the scene waits 20 s for it before Dee comes down the ramp anyway.

**[CASH unties the twine on the Mild Peril bowl. He lifts the cloth. It isn't stew. Inside: a folded
linen napkin, pressed with hotel corners. A silver soup spoon, heavy, old, engraved with the crest of
a Grand Terminus hotel. And a scrap of paper in a careful hand that is not Lettie's copperplate:
*For when you stop pretending. D.*]**

**[DEE comes down the ramp with the stew pot on her hip and stands over him.]**

> **DEE:** You took a week to open it.
> **CASH:** I thought it was stew.
> **DEE:** I know you did. I wanted you to carry it. *(She nods at the spoon.)* Twelve years in that hotel. They fired me for serving the Board soup they didn't order. I took the spoon on my way out.
> **CASH:** You stole a spoon.
> **DEE:** I took a *wage*. *(beat)* I've known since the orchard, Cash. The way you held a bandage. You don't learn that in a camp. *(She ladles stew from the pot into the second bowl, fresh and hot, on top of whatever was in it.)* You can stop pretending you like the stew.
> **CASH:** I do like the stew.
> **DEE:** *(a very long look)* ...That's the first lie you've told me I believe.

`[HABIT CHECK: refined (tuck the napkin into his collar, spoon held correctly, tipped away from him) / rough (eat it with his hands) | trust +2 / 0, witnesses: chr_dee, chr_pip]`
- If **refined**: **[CASH tucks Dee's napkin into his collar. He holds the hotel spoon the right way.
  He eats the stew properly, slowly, in front of everyone, on a burnt ramp in a swamp.]**
  **[PIP, watching from halfway up the ramp, quietly takes a rag out of his pocket and tucks it into
  his own collar.]**
  > **DEE:** *(watching Pip, then Cash)* Hm. *(beat)* Elbows, Pip. *(Pip fixes his elbows. So, by
  > reflex, does Cash.)*
- If **rough**: **[CASH eats with his hands, like he's done for five years.]** **DEE:** "You don't
  have to do that any more." **CASH:** "I know." *(He keeps doing it.)* **DEE:** "Hm. Stubborn. That's
  not from them. That's from us."

### 2. The circle
**[The CAPTAIN comes out of the net loft. She has slept two hours and looks it. She sits on an upturned
barrel at the top of the ramp. The gang settles into a rough half-circle on the ramp and the
remaining walk. Same shape as the trial at Mild Peril. CASH stays standing at the bottom.]**

`[HABIT CHECK: refined (remain standing while a lady is seated) / rough (sit) | 0]`
- If **refined**: **CAPTAIN:** "Sit down, Cash. You're making the furniture nervous." *(He sits on the
  ramp. The gang notices he sits only after she said so. Nobody comments. Hen writes nothing down, which
  for Hen is a comment.)*
- If **rough**: he sits. **CAPTAIN:** *(noting it)* "Huh."

> **CAPTAIN:** Children. Second vote. *(beat)* Last time we did this, I asked him one thing and he knew the number. This time I'm not asking him anything. I'm asking you.

**[One by one, the gang speaks. Each gets one line. Lines are chosen by Trust tier, In the Know, and
chapter flags. Below: the line for each, with variants.]**

- **DEACON** *(always first; he asked to be)*:
  > **DEACON:** That reminds me of a man I knew. *(beat)* I met Cornelius Harrowgate the Third once. Line opening, Coffin Bend, '71. He walked down the line shaking hands, and when he got to me he looked at my face and then at the little board with my name on it, and he said "Thank you, Mr. Moss." *(beat)* I never told a soul. It complicated my hate. *(He looks at Cash.)* I've been looking at his son's hands for five years, wondering why they looked familiar. They looked familiar because they shook mine.
  > *(If `stoker_knew_deacon`)* **DEACON:** And a man named Lemuel Archer sends his regards. Says you came up a paddle wheel asking after me. *(beat)* Nobody ever asked after me on a railroad.
- **DEE:** *(In the Know by script)* "He ate the stew. With a spoon. That's my vote."
- **HOB:**
  - *High/Middle:* "He carried Wick in a chair. Wick didn't ask. *(beat)* I'll take a man who carries things nobody asked him to."
  - *Low:* "Biscuit's been to a dentist, friend. A good one. I always knew. I didn't know I knew." *(He doesn't say how he'll vote.)*
- **PRATT:**
  - *In the Know:* "I've been taking Latin lessons from him in the dark for a year. My Latin's worse than ever. In public. *(beat)* He's a very patient teacher. He's a very bad liar. That's a good combination in a man."
  - *Otherwise:* "He owes me N through Z. A debtor of that size, one keeps close."
- **GOLDIE:**
  - *Any:* "He's had *tutors*, Captain. Real ones. Chemistry! Do you know how many things he could tell me about NITROGLYCERIN?" *(beat)* "I vote yes. Also selfishly."
- **RUFUS:** "Huh! Well." *(He thinks about it.)* "That's lucky." *(If Rufus was In the Know and forgot:)* "Wait. Did I know this? I feel like I knew this."
- **NELL:**
  - *Any:* "He could give me a train." *(Cash opens his mouth.)* "Don't. I want to steal one. *(beat)* I want to steal one *with him.*"
- **AMOS AND ABSALOM** *(standing, instruments out)*: the rewritten verse (jokes.md, Ballad verse 6).
  > **AMOS:** *(singing)* His name it was Cornelius, Phineas too,
  > **ABSALOM:** *(singing)* and the fourth of his name, which is three more than you.
  > **AMOS:** *(stopping)* It doesn't SCAN.
  > **ABSALOM:** Neither does HE.
  > **AMOS:** *(to the Captain)* That's our vote. We need him for the rhyme.
- **WICK:** "I knew your father." *(beat; to everyone, firmly)* "Good man. Bad hat." *(The gang turns.
  It's the first time he's said it the other way round. Nobody knows what it means. Wick doesn't
  explain.)*
- **HEN:**
  - *In the Know:* "Took you long enough." *(beat)* "Five years. I timed it."
  - *Otherwise:* "He walked into the Marshal's camp with no gun. He came through the Drowned Pines without being sent. He stayed." *(beat)* "That's three things. I only need one."
- **PIP:**
  - *Any:* "He paid me in *bowing*." *(The gang looks at him.)* "Five years of his washing! For bowing lessons! I thought it was how outlaws *were*!" *(beat, quieter)* "...It's alright, actually. I'm good at it now. Dee says manners are fine. You just have to use them on the right people."
  - *(If `stiltwater_first_dee_pip`)* "And he came in the boathouse first. For me and Dee. Before the Captain." *(beat)* "Sorry, Captain."
    **CAPTAIN:** "Don't be. Right call."
  - *(If `stiltwater_first_captain`)* "He went after the Captain first." *(beat)* "That's right. That's what you do. *(looking at Dee)* Lettie and Hen got us anyway."
    **DEE:** "Good." *(She does not say anything else.)*
- **CORNY:** *(standing)* "I'd like to say something, Captain." **CAPTAIN:** "You're exiled too, Webb."
  **CORNY:** "Certainly. *(beat)* I'd still like to say something." *(He sits down again without saying
  it. That was it.)*
- **LETTIE** speaks last, after Cash (see Objective 4).

### 3. Cash speaks
**[The CAPTAIN looks at CASH for the first time since she sat.]**

> **CAPTAIN:** You've heard them. *(beat)* You get to talk once. Then we vote.

```choice
id: ch6_the_vote.speak
prompt: "CAPTAIN: You get to talk once. Then we vote."
witnesses: [chr_captain, chr_lettie, chr_deacon, chr_pratt, chr_hob, chr_dee, chr_pip, chr_goldie, chr_rufus, chr_amos, chr_absalom, chr_nell, chr_wick, chr_hen]
options:
  - key: a
    label: "Confess everything."
    tag: confess
    line: "CASH: (standing) My name is Cornelius Phineas Harrowgate the Fourth."
    reply:
      - "CASH: I was born at Harrowgate Hall in Buttermilk Valley in a room with my name over the door. There's a river with my name on it. I was christened in the cathedral at Grand Terminus, which I told every one of you I'd never seen."
      - "CASH: I don't know how much money I have. Nobody does. It's somewhere near forty million dollars and a ferry."
      - "CAPTAIN: (very quiet) And the farm."
      - "CASH: Eleven hundred dollars. My uncle called it in the year after I ran. (beat) My first board meeting was the one where he proposed it. The Plan of Consolidation, item four on the agenda. I read the agenda. I ran the night before."
      - "CASH: I'll never know if I could have stopped it. I know I didn't try."
      - "(Silence.)"
      - "CASH: I told myself I ran because I wanted one thing in my life that nobody had bought for me. Then I found you. And I lied to you every day for five years so I could keep it. (beat) That's all of it. You can have all of it. It's the only thing I own that's actually mine."
    effects: {trust: 10, honor: 10, flags_set: [vote_confessed]}
  - key: b
    label: "Offer to buy them back."
    tag: refined
    line: "CASH: (taking a chequebook from inside his shirt; it's soaked) I can make this right. Name a number. Any number. For the farm, for Stiltwater, for all of it."
    reply:
      - "(Silence. A very long one.)"
      - "PRATT: (taking the cheque he writes, reading it) Harrowgate Savings and Trust. (beat) We robbed this bank."
      - "(Every head turns, for a moment, to the empty crate where Virgil used to sit with the ledger.)"
      - "GOLDIE: Who's going to cash it? Virgil did the banking."
      - "CAPTAIN: (holding out her hand for the cheque; she looks at the number; she folds it once and puts it in her coat) ...We'll take it."
      - "CASH: (startled) You'll—"
      - "CAPTAIN: We're poor, Cash. Poor people take the money. That's not the same thing as being bought. (beat) But you knew that. You just wanted to see if it worked."
    effects: {trust: -15, flags_set: [vote_bought]}
  - key: c
    label: "Say nothing. Leave."
    tag: deflect
    line: "(CASH stands. He looks at them all, once each. He picks up Dee's spoon and puts it in his pocket. He walks up the ramp, past the Captain, to the horse barge, and starts to saddle Biscuit.)"
    reply:
      - "(Nobody moves. HOB, without a word, goes to help him with the girth.)"
      - "HOB: (quietly) She's got a sore near the withers, friend. Pad it."
    effects: {flags_set: [vote_left]}
    goto: leave
```

**Note:** `money_usd` is not changed by option b. The cheque is drawn on the Harrowgate Savings and
Trust and cannot be honoured until after the Convention; the Captain keeps it in the coffee can. It
returns in Chapter 7 and the epilogue (the gang never cashes it; in The People's Line it pays for the
first car's paint).

### 4. Lettie
**[LETTIE has been sitting apart, on the edge of the walk, hat in her lap, the score on the band in
copperplate. She stands.]**

- If **confessed**:
  - If `lettie_river_told`: **LETTIE:** "He told me the name of the river. Two days before he told you."
    *(beat)* "I vote for the river."
  - Else: **LETTIE:** "I asked him why he never told me. He gave me an answer. *(beat)* That was the
    first one. This was the second. I can count."
- If **bought**:
  - **LETTIE:** *(putting her hat on)* "You don't have to buy me, Cash. I was free." *(She raises her
    hand anyway. It's the worst thing she could have done to him and they both know it.)*
- If **left**: Lettie's line is in Objective 5.

### 5. The vote
**[The CAPTAIN stands.]**

> **CAPTAIN:** Hands. All for the man in front of us.

- **Vote count by Trust** (after this mission's deltas), animated hand by hand:
  - Always up: Dee, Deacon, Hen, anyone In the Know, the twins ("for the rhyme"), Nell, Goldie.
  - Up at Middle or High: Hob, Pratt, Rufus, Pip, Lettie.
  - The Captain votes last.
  - At Low Trust (only reachable if option b was taken), Hob, Pratt and Rufus keep their hands down,
    and Lettie's goes up slowly, per her line. It is still a majority.
- **Corny's vote.** As the hands go up, the camera finds CORNY on his crate. His chin is on his chest.
  His eyes are closed. He is asleep, for the first time since Mild Peril.
  > **PIP:** *(whispering)* Corny's asleep.
  > **CAPTAIN:** *(looking at him a long time)* Leave him. Man's earned it.
  > **WICK:** *(lifting Corny's limp hand up by the wrist and holding it there)* He votes aye. I knew his father.
  > *(The gang laughs. It's the first real laugh on the ramp.)*
- **The Captain** raises her hand.

> **CAPTAIN:** *(hand still up)* That's both of you, then. You and the napping one. *(beat)* You're not exiled.

**[Leave branch, label `leave`.]** Plays instead of Objectives 4 and 5 if option c.
- **If Trust >= 60:** **[CASH rides Biscuit off the barge onto the north bank and away into the
  Drowned Pines. He doesn't look back. Behind him, one horse, then another, then all of them. The
  CAPTAIN, last, on her grey.]**
  > **LETTIE:** *(drawing level with him)* Didn't say a word.
  > **CASH:** No.
  > **LETTIE:** *(riding beside him)* That's the most honest thing you ever said, then.
  - The vote never happens. The Captain, riding: "Well. That was a vote." Sets `gang_follows`.
- **If Trust < 60:** **[He rides off alone. Nobody follows. On the ramp, the gang sits in silence.
  Then HEN gets up, takes her rifle, and walks to her horse.]**
  > **CAPTAIN:** Hen.
  > **HEN:** I'm not following him. *(beat)* I'm tracking Virgil. He's going the same way.
  - Sets `gang_follows_late`. In `ch6_settling_accounts`, Hen catches up with Cash at the wreck; the
    rest of the gang arrives at the end of that mission, and the Captain's Step Twelve speech plays
    there instead (builders: reuse Objective 6 with the location swapped).

### 6. Step Twelve
**[The CAPTAIN climbs onto the barrel. She looks at the burnt village, the lagoon, the gang, and CASH.
She takes out her spyglass. She doesn't use it. She puts it away.]**

> **CAPTAIN:** Children. Twelve days to the Convention. His uncle wants to take every farm in the Territory, and he wrote my husband down as an obstruction, in pencil. *(beat)* There's a book that says so. The heir stole it.
> **CAPTAIN:** *(If `ledger_delivered`)* And gave it to the law, which I never thought I'd say was the right thing to do with anything.
> **CAPTAIN:** So. Step Twelve. *(She stops. She looks at Cash. She laughs, once, at herself.)* Step Twelve: we take the rich boy to his party. *(beat)* I can't believe I'm saying Step Twelve.

**[THE TURN. For five chapters, the gang has chanted every Step back without enthusiasm. Not this
time.]**

> **GANG:** *(all of them, loud, ragged, meaning it)* STEP TWELVE!
> **CAPTAIN:** *(startled, almost moved)* ...Well. Don't get used to it.

### 7. The Courtesy
**[A bell rings across the water. A white houseboat with red geraniums glides out of the smoke and
stops at a polite distance. WREN stands at the rail with his bowler in his hand. Beside him, MR.
POMFREY, holding a garment bag. Behind them, coupled to nothing, painted on the houseboat's side
in fresh gilt by somebody who couldn't resist: *THE COURTESY (BAYOU ANNEX)*.]**

> **WREN:** Good morning. Mrs. Thorne. Mr. Harrowgate. I couldn't help overhearing. *(beat)* I could, in fact. I chose not to.
> **WREN:** The agency would be honoured to convey the heir and his party to Grand Terminus. The Courtesy is at the Crawdad Landing siding. Hot baths, sir. Fresh linen. Mr. Pomfrey has pressed fourteen shirts.
> **POMFREY:** *(holding up the garment bag)* Fifteen, sir. One for Mr. Webb.
> **CAPTAIN:** *(standing on her barrel, very upright)* Mr. Wren.
> **WREN:** Mrs. Thorne.
> **CAPTAIN:** We'll take our own horses, thank you.
> **WREN:** *(inclining his head; it's the answer he expected, and liked)* Of course. *(beat)* We'll be riding alongside. At a polite distance. You won't notice us.
> **MABEL:** *(from the roof, waving both arms)* YOU'LL NOTICE ME A BIT!

```choice
id: ch6_the_vote.courtesy
prompt: "WREN: We'll be riding alongside. At a polite distance."
witnesses: [chr_captain, chr_lettie, chr_corny, chr_dee]
options:
  - key: a
    label: "Ask Pomfrey for one shirt."
    tag: refined
    line: "CASH: Pomfrey. One shirt. (beat) I'll wash it myself."
    reply:
      - "POMFREY: (handing it across the water on a boat hook, overcome) You'll... wash it, sir?"
      - "CASH: Lettie's going to show me."
      - "LETTIE: (from the ramp) I am not."
      - "DEE: I will."
      - "POMFREY: (pressing a handkerchief to his eye) I've just pressed my cuffs, sir. I asked you not to do this."
    effects: {trust: 2}
  - key: b
    label: "\"Tell my mother I'm coming.\""
    line: "CASH: Mr. Wren. Tell my mother I'm coming. (beat) Tell her I'm bringing people."
    reply:
      - "WREN: (taking out his pen) 'Coming. Bringing people.' (He writes.) How many people, sir? She'll want to do the seating."
      - "CAPTAIN: Sixteen. And a dog."
      - "WREN: She'll love the dog."
    effects: {flags_set: [mother_forewarned_ch6]}
  - key: c
    label: "\"Race you.\""
    tag: rough
    line: "CASH: Race you to Grand Terminus, Mr. Wren."
    reply:
      - "WREN: (the faintest smile) Sir. We Never Nap."
      - "NELL: (standing up very fast) Is it a race? Is it an actual race? I need to know if it's an actual race."
    effects: {flags_set: [race_to_terminus]}
```

**[The houseboat drifts back into the smoke. The gang begins packing what's left. CORNY wakes up,
looks around, sees his hand being held up by Wick, and says, with total confidence:]**

> **CORNY:** I'm awake. I was resting my eyes in a vigilant manner.
> **WICK:** *(letting go)* You voted.
> **CORNY:** *(a pause)* Certainly. How did I vote?
> **CAPTAIN:** You're back in, Webb.
> **CORNY:** *(very quietly, to nobody)* ...Oh good.

**Mission complete.**

---

## Fail conditions
None. Every branch completes.

## Optional and ambient lines
- **GOLDIE** *(after, to Cash, packing)*: "You said 'exothermic' at the Comet. Was that a tutor?"
  **CASH:** "Dr. Penhallow." **GOLDIE:** *(writing it down)* "I want his address. Not for anything."
- **NELL** *(to Cash, packing)*: "Do you know the *Iron Sovereign*? The display engine? Biggest in the
  H.T.?" **CASH:** *(very carefully)* "...I've heard of it." *(Seed for `ch7_through_the_wall`.)*
- **PIP** *(bowing to Dee, perfectly)*: "Thank you for the stew, Miss Ruiz." **DEE:** "Don't you dare
  start." **PIP:** *(bowing again)* "Too late."
- **RUFUS:** "Got bit by a gator last night. Just a little one. It let go when it found out who I was."
- **HOB** *(to Biscuit)*: "Harrowgate's Imperial Consequence. *(He tries it out.)* Biscuit Imperial
  Consequence. Hm. I'll work on it."

## Cover / honor / Trust

| Event | Trust | Honor |
|---|---|---|
| Spoon Habit Check (refined; Dee and Pip witness) | +2 | |
| Speak: confess / buy back / leave | +10 / -15 / 0 | +10 / 0 / 0 |
| Courtesy: shirt / mother / race | +2 / 0 / 0 | |

Expected Trust leaving this mission: confess 69 to 100; buy back 42 to 87; leave unchanged.
`ch7_roll_call`'s People's Line ending needs Trust >= 70.

## Rewards
- Gang reinstated (`gang_reunited`, unless `gang_follows_late`).
- Dee's hotel spoon and napkin (key items; the spoon is usable as a camp interaction, and Pip asks to
  borrow it).
- Flags: `vote_confessed` / `vote_bought` / `vote_left`; `gang_follows` / `gang_follows_late`;
  `mother_forewarned_ch6` / `race_to_terminus`.
- The Ch6 Ballad verse is added to the campfire songbook.

## Notes for builders
- Stage the circle exactly like the Chapter 5 trial (same camera angles, same order of faces) so the
  player feels the mirror. The difference is the light: dawn instead of night.
- The gang's "STEP TWELVE!" with enthusiasm is the payoff of a five-chapter running gag (bible 4.5).
  Record it loud and messy. The Captain's reaction should be genuinely surprised.
- Corny's sleep pays off his whole Chapter 6 idle (eyes open). He must be visibly asleep before Wick
  lifts his hand.
- Dee's spoon: canon addition. She took a silver soup spoon from the H.T. hotel when she was fired;
  she gives it to Cash in the first stew bowl.
- Deacon's speech reveals his secret (characters.md: he met Cornelius III, who thanked him by name).

## New named characters (this mission)
None.
