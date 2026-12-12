# ch5_the_long_ride: The Long Ride

| Field | Value |
|---|---|
| Chapter | 5, outline mission 8 of 8 (chapter finale) |
| Giver | the Captain |
| Start | Dead Mule Wash, outside Last Resort (continues directly from `ch5_one_last_job`) |
| Prerequisites | `ch5_one_last_job` |
| Unlocks | Chapter 6 (`ch6_crawdad_landing`); Mild Peril camp is closed to Cash |
| Gang present | everyone except Virgil (gone) and, for the ride, Lettie (riding far ahead) |
| Teaches / showcases | the cinematic player-controlled ride (formation by Trust), the trial: a social scene in which each member speaks once, varied by flags |
| Length | 20 to 25 minutes |
| Reason to exist | The chapter's straight beat and the end of the first half of the game. The gang that chose him finds out who they chose. Each of them gets one sentence. Then they vote. |
| Best laugh | Corny, standing: "While we're doing this, I'm a Plunkett agent." Silence. Wick: "I knew your father." |

**Tone note for everyone building this mission:** this is the beat that plays completely straight
(bible 2.2). The only joke allowed is Corny's confession and Wick's reply, which must land as both a
laugh and a blow. Small human lines (Dee's, Rufus's, the twins') may be gentle, but never a gag. No
music cue under the trial except the fire.

---

## Part 1: The ride

**[Dead Mule Wash, 01:00. Moonlight. The gang mounts up in silence. Far ahead on the flat, a single
rider: LETTIE, a dot in the moonlight, going home.]**

**[MUSIC: the Ballad of Cash Calloway, slowed to half time, fiddle and harmonica, arranged as if the
twins were playing it very far away. Only the chorus. No comic verses.]**

> *Oh Cash Calloway, Cash Calloway,*
> *where'd you come from, who are you, Cash Calloway.*

### 1. Ride to Mild Peril (player-controlled, 14 km)
- The player controls Biscuit. The camera is wide and low. The gang rides in a loose formation;
  **each member's distance from Cash is set by their personal Trust** (systems: per-member loyalty
  plus In the Know), and **In the Know members ride beside him.**
  - Corny rides at Cash's stirrup, always.
  - In the Know members: within 3 m.
  - Others: 10 to 40 m, scaled by loyalty. They hold that distance; if Cash drifts toward them, they
    drift away, gently, without looking at him.
  - The Captain rides at the front, 30 m ahead, and never looks back.
  - Lettie: 400 m ahead; unreachable (she speeds up if approached).
- There is no objective marker. The trail is obvious. If the player stops, the gang stops too, at
  their distances, and waits. If the player rides away from the gang for 20 s, the gang keeps riding
  home without him; the camera stays with the gang; a slow fade returns Cash to the formation. (No fail.)
- **Ride-alongside lines.** If the player rides to within 5 m of a member (or they're already there),
  one line plays, once. Most are silence, scripted as a look. These are the only words on the ride.

| Member | Condition | Line |
|---|---|---|
| Corny | always | "I'm here, sir." *(beat)* "Cash. I'm here, Cash." |
| Corny | second approach | "Shall I tell them? About me?" **CASH:** "Not yet." **CORNY:** "Certainly." |
| Hen | `in_the_know(chr_hen)` | "I'm riding here. That's all it means." |
| Hen | not ITK | *(she looks at him, then at the horizon, and says nothing; she does not drift away, either)* |
| Deacon (wagon) | any | "Not now, son. At the fire. Everything at the fire." |
| Dee (wagon) | — | Dee is at camp, not on the ride. |
| Hob | ITK | "Biscuit's doing fine, friend. Look at her. She doesn't care whose she is." |
| Hob | not ITK | *(he rides away, slowly. Then, after five seconds, he lets Turnip Augustine drift back, because Turnip likes Biscuit. He doesn't stop him.)* |
| Goldie | ITK | "I've still got your list. I'm not giving it back." |
| Goldie | not ITK | *(she opens her mouth. Shuts it. Holds up eight fingers. Then puts her hand down, because she doesn't know what it was going to mean.)* |
| Pratt | ITK | *(quietly)* "*Ablativus absolutus.* Everything having been said. *(beat)* That's the one you taught me." |
| Pratt | not ITK | "Not yet, Cash. I'm still finding the word. I'll find it. I've got A to M." |
| Rufus | any | "It's a nice night, at least. *(beat)* I'm going to stop talking." |
| Nell | any | *(she spurs on, away, to the front, next to the Captain)* |
| The Captain | any | *(she does not turn. Her hand comes up, once, a signal: not now.)* |

**[The Gullet. The Bridge of Moderate Concern against the stars. The music fades.]**

### 2. Camp
**[Mild Peril. The fire is up. DEE, DEACON, PIP, WICK and the TWINS are waiting; they've been
waiting since ten. The twins are playing the old Ballad, the cheerful one, the wrong verses. They see
the faces coming down the street. The fiddle stops mid-bar. The harmonica holds one note too long.]**

**[LETTIE's horse is already at the line, unsaddled. LETTIE is sitting on her stump at the edge of the
firelight, hat on, rifle across her knees, looking at the fire.]**

> **PIP:** *(running up, gravel voice)* How'd it— *(normal voice, seeing their faces)* What happened? Where's Virgil?
> **CAPTAIN:** *(dismounting)* Virgil's gone. Virgil sold us. *(She walks to the fire.)* Everybody sit. Everybody. *(She doesn't look at Cash.)* You too.
> **DEE:** *(looking at Cash, then at the Captain)* I'll get bowls.
> **CAPTAIN:** No stew, Dee.
> **DEE:** *(already ladling)* There's always stew.

---

## Part 2: The trial

### 3. The fire
**[Everyone in a ring round the fire. Cash on a crate on the far side from the Captain. Corny beside
him. Virgil's place is empty; the CAPTAIN lays the torn ledger page on his crate and puts a stone on
it. The CAPTAIN stands.]**

> **CAPTAIN:** Rufus, Hob, Goldie and I were in the vault. Tell them, Rufus. Just what you saw. Not what you think.
> **RUFUS:** *(standing, hat in his hands; he tells it plainly, and it is terrible in his voice because he is so kind)* There was a room. It had gold in it. With his letters on. C, P, H, four. There was a picture of him with Biscuit when she was little. There was a little silver rattle. And a little chair. *(beat)* The bank man said his name. And he was so *happy* to see him. *(He sits.)*
> **CAPTAIN:** His name's Cornelius Harrowgate. His family owns the railroad. All of it. *(beat)* Everybody speaks once. Then we vote. Cash doesn't speak till I ask him. *(beat)* Cornelius doesn't.

**The order of speakers is fixed. Each speaker plays exactly one line set, chosen by the first
condition that is true (top to bottom).** Builders: every speaker must have a default.

### 4. Each speaks once

**DEE**
- *(always; Dee is In the Know by `dee_knows`):*
  > **DEE:** I've known since the orchard. *(She hands Cash a bowl. Nobody else has one yet.)* Sit down. Eat.
  > **PIP:** *(staring)* You *knew*?
  > **DEE:** I cooked for his kind twelve years. He holds a spoon like it'll report him. *(to the circle)* He's eaten my stew five years and never once said it wanted salt. *(beat)* It wants salt. He knew. He never said. That's a kind of manners too.
  - If `trust_taken`, add: "And put that gold down before you put your back out."
  - Cash eats, because she's watching. `[HABIT CHECK: refined (dab his mouth with the corner of the cloth) / rough (wipe it on his sleeve) | no effect: Cover is retired]`
    > If refined: **DEE:** *(quietly, only to him)* "You can stop pretending to like it, too." **CASH:** "I've never pretended." **DEE:** *(a beat; she looks away)* "...Eat."
    > If rough: **DEE:** *(quietly, only to him)* "Don't. Not tonight. Use the cloth. Nobody here minds which any more."

**HEN**
- If `flag(hen_told_at_spring)` or `in_the_know(chr_hen)`:
  > **HEN:** I knew from his boots. The first week. He told me himself at the spring. *(beat)* I don't vote against a man for telling me the truth. Even late.
- If `flag(lied_to_hen)` (from `ch4_snow_tracks`):
  > **HEN:** He lied to me in the snow. *(beat, and that's all, and it's enough)*
- If `flag(hen_asked_twice)`:
  > **HEN:** I asked him in the snow. I asked him at the spring. He gave me "string". *(beat)* Five out of a hundred.
- Default:
  > **HEN:** Handmade boots. Five years ago. Resoled since, badly. By him. *(beat)* I've been waiting five years for him to say it. He let a bank man say it instead.

**PRATT**
- If `in_the_know(chr_pratt)`:
  > **PRATT:** He's been teaching me Latin at night. For a year. *(to the circle, defiant)* My Latin got worse in public *on purpose*. To protect him. *(beat; to Cash)* *Mea culpa.* That's right, isn't it? *(Cash nods.)* Then I've finally said one thing right.
- If `flag(banks_where_money_sleeps)`:
  > **PRATT:** "Banks are where the money sleeps." I wrote it down. I was going to put it on my stone. *(beat)* He'd know. He's tucked it in at night.
- Default:
  > **PRATT:** Five years he's corrected my Latin. I thought he did it to be cruel. *(beat)* He did it because it was *wrong*. *(quieter)* Somebody paid for him to know that. Nobody paid for me. *(beat)* I don't know which of us I'm angrier at.

**HOB** *(if Hob was captured and rescued, or not, same lines)*
- If `in_the_know(chr_hob)`:
  > **HOB:** I asked could I see his stables one day. He said yes. *(beat)* I'd still like to, friend.
- Default:
  > **HOB:** I don't know about any of this. *(He looks at Biscuit, at the line, golden under the mud.)* I know she was born in a better barn than mine. I know he never once let her go hungry, or cold, or scared. *(beat)* That's all I know about him. I thought it was enough.

**GOLDIE**
- If `in_the_know(chr_goldie)`:
  > **GOLDIE:** I knew. He gave me a list of things I could buy if I kept quiet. I kept quiet. *(beat)* I never bought anything on it. I just liked having the list.
- If `cave_saved == 'virgil_goldie'` (Cash came for her in the Glory Hole):
  > **GOLDIE:** He came for me in the mine. Through the water. With Ironside shooting. *(beat)* A rich man came for me. Nobody rich ever came for me. *(She stops. She can't finish.)*
- Default:
  > **GOLDIE:** He said "exothermic". *(beat)* I thought it meant he *loved chemistry*. *(beat)* It meant he had *tutors*. *(Her voice cracks on the word.)*

**RUFUS** *(already spoke; gets one more line, as everyone does, now for himself)*
- If `in_the_know(chr_rufus)` (forgot by design):
  > **RUFUS:** I feel like I knew this. Did I know this? *(beat)* I think I knew this once and it fell out. *(quiet)* I'm sorry, Cash. Things fall out of me.
- Default:
  > **RUFUS:** I said everybody's hiding something. Up in the snow. *(beat)* I didn't think it'd be this big. *(He looks at Cash.)* It's a lot of chairs.

**NELL**
- If `in_the_know(chr_nell)`:
  > **NELL:** He could've given me a train any time. *(beat)* He didn't. *(beat)* Good. I still want to steal one.
- If `flag(promised_nell_comet)` (from `ch3_footplate`):
  > **NELL:** He promised me I'd drive the Comet. He could've just *bought* it. *(beat)* He promised instead. I don't know what that means.
- Default:
  > **NELL:** *(checking her watch)* Four hours eleven. That's how long I've been angry. *(beat)* I'm going to keep timing it till it stops.

**AMOS and ABSALOM** *(one turn, together)*
- If `in_the_know(chr_amos)`:
  > **AMOS:** We knew. **ABSALOM:** We had a verse. **AMOS:** We couldn't sing it. **ABSALOM:** We'll sing it now. **AMOS:** *(not singing it)* Later.
- Default:
  > **AMOS:** Two years. **ABSALOM:** Forty-one verses. **AMOS:** Every one of them wrong. **ABSALOM:** *(a long pause)* ...Not the bit about the horse made of gold. **AMOS:** *(looking at Biscuit)* No. *(beat)* That bit was right.

**PIP**
- If `in_the_know(chr_pip)`:
  > **PIP:** I knew. I was sworn. *(beat)* I'm still sworn. *(to the Captain, desperate)* Can I stop being sworn now?
- If `flag(pip_heard_nanny)`:
  > **PIP:** His nanny called him Cornelius. In the hotel. I heard. *(beat)* I didn't tell. I thought it was an outlaw name.
- Default:
  > **PIP:** *(standing, his own voice, shaking)* I copied you. All of it. The napkin. The bowing. Standing up for ladies. "Pardon." *(beat)* I thought that's what outlaws did. *(beat)* What do I do now? Do I stop? *(He sits down before anyone can answer.)*

**LETTIE** *(from her stump at the edge of the light; she doesn't come into the ring)*
- *(always; Lettie is never In the Know; bible 6.1):*
  > **LETTIE:** *(not looking at him)* I told you about my pa. I told you about the river. *(beat)* What did you tell me? *(She looks at him, finally.)* Your name was a luggage tag.
  - If `second_lettie` (she was his second in `ch5_high_noon_ish`): add, very quietly: "Miss Crane will act for you. *(beat)* Miss Crane didn't know who she was acting for."

**WICK**
- *(always):*
  > **CAPTAIN:** Wick?
  > **WICK:** *(waking, or not having been asleep)* Pass.

**DEACON** *(last, as the elder)*
- If `in_the_know(chr_deacon)`:
  > **DEACON:** I've known a while. I've been telling long stories on purpose. You all thought I was getting old. *(beat)* I am. But that wasn't why.
  > *(then continue with the default below)*
- Default (always plays):
  > **DEACON:** That reminds me of a man I knew. *(The gang braces. He goes on, slow, warm, and for once he gets to the end.)* Laid track twenty years for the H.T. Line opening at Halfway Tank, eighteen and seventy-four. The owner come down the line in his fine car, shaking hands. Most of 'em don't look at you. This one stopped. Looked at the man. Said, "Thank you, Mr. Moss." *By name.* *(beat)* I never told a soul. It made my hate complicated. *(beat; to Cash)* That was your father, son. *(beat)* And the man was me. *(He sits.)* It's always me.
  > **DEACON:** *(to the Captain)* I vote he stays. I'll say why at the vote. I've said it.

### 5. The Captain's question
**[The CAPTAIN walks around the fire to stand in front of Cash. She takes off her hat. She doesn't
shout. Her voice is very quiet; the fire is the loudest thing.]**

> **CAPTAIN:** I've got one question, Cornelius. Then you can say whatever you like.
> **CAPTAIN:** How much did my farm cost your family?

```choice
id: ch5_the_long_ride.thornes_crossing
prompt: "CAPTAIN: How much did my farm cost your family?"
witnesses: [chr_captain, chr_lettie, chr_hen, chr_deacon, chr_dee, chr_pratt, chr_hob, chr_goldie, chr_pip, chr_rufus, chr_nell, chr_amos, chr_absalom, chr_wick, chr_corny]
options:
  - key: a
    label: "Say the number."
    tag: confess
    line: "CASH: (without looking away) Two thousand three hundred and forty dollars. Called on ninety days' notice, the fourteenth of March, eighty-eight, at six and a quarter percent. It was item nine on the agenda. (beat) It was on the deed in the Comet's safe. I read it over your shoulder. I've said it to myself every night since."
    reply:
      - "(Silence. The CAPTAIN closes her eyes.)"
      - "CAPTAIN: (barely) Item nine."
      - "CAPTAIN: (opening them) He knew the number. (to the circle) He knew it to the quarter percent. (to Cash) That's worse, son. You know that's worse."
      - "CASH: I know."
    effects: {trust: 5, flags_set: [said_the_number]}
  - key: b
    label: "\"I don't know.\""
    tag: deflect
    line: "CASH: I don't know."
    reply:
      - "CAPTAIN: (a long look) Yes, you do."
      - "(She waits. He doesn't say it.)"
      - "CAPTAIN: (putting her hat back on) You've known every number in your life to two decimal places, Cornelius. Don't start not knowing things tonight."
      - "HEN: (quietly, to the fire) He knows."
    effects: {trust: -5, flags_set: [lied_about_the_number]}
  - key: c
    label: "\"Too much.\""
    line: "CASH: Too much."
    reply:
      - "CAPTAIN: (a beat; something almost like a laugh, but not) Yes. It did."
      - "CAPTAIN: (quiet) That's the first true thing a Harrowgate ever said to me."
    effects: {trust: 2, flags_set: [said_too_much]}
```

- If `flag(saw_coffee_can)` and the player chose (a): add, after the Captain's line:
  > **CASH:** And you've got four hundred and twelve.
  > **CAPTAIN:** *(very still)* You counted my can.
  > **CASH:** You left the paper on the rock.
  > **CAPTAIN:** *(the closest she comes to breaking)* Four hundred and twelve. Five years. *(She stops.)* Your family spent that on a *chair*.
- If `flag(warned_captain_about_virgil)`: the Captain adds, to herself, before the vote: "You tried to tell me. About Virgil. You couldn't tell me why. *(beat)* I see why now."
- Trust-fund line (always one plays, by `ch5_one_last_job.trust_fund`):
  - `trust_refused`: **GOLDIE:** "He told the bank man he didn't want it. *(beat)* Who doesn't *want* it?" **CAPTAIN:** "Somebody who's always had it."
  - `trust_taken`: **HOB:** "He tried to take it for us. *(beat)* I didn't like how it looked, friend. Taking from yourself. Like a man robbing his own pocket to pay a friend." **CAPTAIN:** "We are not his charity."
  - `trust_given`: **CAPTAIN:** "He told the bank to give it to us. *(beat)* I'll not be given my own farm back by the family that took it, like a tip."

### 6. Cash speaks
> **CAPTAIN:** Now say whatever you like.

**[The player has no choice here. CASH speaks one line. The line is chosen by state, top to bottom:]**
- If `offered_himself_to_coldwell`: **CASH:** "I'd have gone up those stairs. I'd still go. *(beat)* That's all I've got that's mine."
- If Trust >= 60: **CASH:** "I never lied about one thing. I wanted to be here. With you. More than anything I was ever given. *(beat)* That's not an excuse. It's just true."
- Default: **CASH:** "I ran from them because they wanted me to be someone. You let me be no one. *(beat)* I didn't know that was the best thing anyone ever gave me until tonight."

### 7. The vote
**[The CAPTAIN holds out her hat, upside down. A white stone to stay. A black stone to go. Each member
drops one in, in silence, in the same order they spoke. The camera stays on the hat, not the faces.
Stones click.]**

- Builders: count white stones as: Dee, Deacon, plus every In the Know member, plus Hob if not ITK
  but `cave_saved == 'virgil_goldie'` (Cash came for him). Everyone else black. Lettie does not vote
  (she leaves her stone on her stump: neither colour; it's a cartridge). **The vote always exiles**
  (there are always more black than white, because the Captain votes last).
- The Captain counts aloud. Then drops her own stone.

> **CAPTAIN:** *(counting)* [N] to stay. [M] to go. *(She drops a black stone in. It clicks.)*
> **CAPTAIN:** It's not about the vote, son. *(beat)* I can't look at you and see the farm and see you at the same time. Not yet. *(beat)* You'll leave tonight.

- If any white stones, **DEACON:** *(quietly)* "Not yet. She said not yet. Remember that she said it."

### 8. Corny
**[CASH stands. Picks up his hat. A long silence. Then, beside him, CORNY stands up too, smoothing his
coat, the way a man stands to give a toast he has written in advance.]**

> **CORNY:** While we're doing this, I'm a Plunkett agent.

**[Silence. Total. The fire pops. Every head turns. SERGEANT, by the bedrolls, lifts his head and
growls, very softly, for the first time ever at Corny. Then stops, confused, and puts his head down.]**

> **WICK:** *(into the silence)* I knew your father.

**[A beat. Somebody laughs: one breath out, through the nose, against their will (Rufus, or Pip). It
is not a happy laugh. The CAPTAIN closes her eyes.]**

> **CAPTAIN:** *(eyes closed)* How long?
> **CORNY:** Two years, Captain. I sent one telegram. "Confirmed. Advise patience." *(beat)* Then I stopped. I liked it here. I'm sorry. I've been resting my eyes in a vigilant manner. *(beat)* I'm going with him. Somebody should. Certainly.
> **CAPTAIN:** *(opening her eyes)* Then you're going.

### 9. Leaving
**[CASH saddles Biscuit at the line. Nobody helps. Then HOB walks over, without a word, and checks the
cinch, and the bridle, and her feet, one by one, and walks back.]**

```choice
id: ch5_the_long_ride.what_he_leaves
prompt: "(The camp. Biscuit saddled. The map rock, the coffee can, Lettie's empty stump.)"
witnesses: [chr_captain, chr_dee, chr_hen]
options:
  - key: a
    label: "Put your share in the coffee can."
    line: "(CASH takes his share of the vault money from his saddlebag, every dollar, and puts it in the Captain's coffee can on the map rock. He puts the lid back on.)"
    reply:
      - "CAPTAIN: (not turning round) Take it out."
      - "CASH: It's yours."
      - "CAPTAIN: It's the H.T.'s, and you're the H.T. (beat) Take it out, Cornelius."
      - "(He does. Slowly. The can is lighter than before. Not by much.)"
    effects: {trust: -3, flags_set: [tried_to_pay_into_can]}
  - key: b
    label: "Mark Lettie's hat band."
    tag: kind
    line: "(LETTIE has gone to the line; her hat is on her stump. CASH takes out his knife and, very carefully, cuts one notch on the band. He doesn't change the score. He makes it even.)"
    reply:
      - "HEN: (watching) What'd you write?"
      - "CASH: Forty-one to forty-one."
      - "HEN: She'll say it was a cross wind."
      - "CASH: There's no wind."
    effects: {trust: 2, flags_set: [evened_lettie_score]}
  - key: c
    label: "Leave nothing."
    tag: rough
    line: "(CASH puts on his hat and leads Biscuit to the street without looking back.)"
    reply:
      - "DEE: (catching him at the end of the street) You were going to leave without your stew."
    effects: {}
```

**[At the top of the street, under the MILD PERIL sign, DEE catches up with him. She holds out a bowl,
wrapped in a cloth, tied at the top with string.]**

> **DEE:** For the road.
> **CASH:** Dee.
> **DEE:** It's a different stew.
> **CASH:** What's different about it?
> **DEE:** *(a long look)* You're carrying it.

**[She goes back down the street. She doesn't look back either.]**

**[LETTIE is at the line with her horse, saddled. As Cash and Corny ride up the street, she mounts and
rides the other way, out through the back of the canyon by the goat path, alone. She'll be gone two
days. Nobody stops her.]**

**[CASH and CORNY ride under the Bridge of Moderate Concern and down the Gullet. Biscuit's hooves.
Corny's horse. Nothing else. At the mouth of the Gullet the desert opens, silver, enormous.]**

> **CORNY:** Where are we going, sir?
> **CASH:** East.
> **CORNY:** What's east?
> **CASH:** *(beat)* Water.

**[They ride east into the dark. The camera stays at the mouth of the Gullet as they get smaller.
No music. Wind. Then, faint, from back up the canyon, a harmonica: the Ballad, the slow chorus,
played once, by someone who isn't supposed to be playing it.]**

**TITLE CARD:** *Dry.*

**CHAPTER FIVE COMPLETE.**

---

## Fail conditions
None. The ride cannot be failed (drifting away fades back to the formation). The trial has no fail
state.

## Optional and ambient lines
None during the trial. During the ride, only the table in Objective 1. At camp before the trial (if the
player walks around before sitting at the fire; 60 s window):
- **SERGEANT** brings Cash a slipper. A velvet one. He drops it at his feet and sits. Nobody laughs.
  Cash picks it up and puts it in his coat.
- **WICK** (if approached): "*Sit down, son. Sit down. It's all right. I've been tried by better.*"
- **DEE** (if approached): "Sit. You'll want to be sitting."

## Cover / honor / Trust
Cover is retired (since `ch5_one_last_job`). All deltas here are **Trust**.

| Event | Trust | Honor |
|---|---|---|
| Thorne's Crossing: the number / "I don't know" / "Too much." | +5 / -5 / +2 | |
| What he leaves: coffee can / Lettie's hat band / nothing | -3 / +2 / 0 | |
| Each white stone in the vote | recorded (`ch5_vote_white`) for `ch6_the_vote` comparisons | |

## Rewards
- **Dee's Stew (wrapped)**: an item that never spoils. Eating it restores all cores. It can be eaten
  once. Players who keep it to Chapter 6 get a line from Corny on the skiff: "You're not going to eat
  it, sir?" "Not yet."
- **Sergeant's Slipper** (if picked up): a velvet slipper, monogrammed C.P.H. It was always his.
- Chapter 6 opens: Cash and Corny, penniless (the vault money stays with the gang; Cash's personal
  cash is set to $0.00 by script: "*He left it on the rock.*"), heading for Mudcat Bayou.

## Notes for builders
- Flags read: `dee_knows`, `in_the_know(chr_*)` for every member, `hen_told_at_spring`, `lied_to_hen`,
  `hen_asked_twice`, `banks_where_money_sleeps`, `cave_saved`, `promised_nell_comet`,
  `pip_heard_nanny`, `second_lettie`, `saw_coffee_can`, `warned_captain_about_virgil`,
  `trust_refused` / `trust_taken` / `trust_given`, `offered_himself_to_coldwell`, Trust.
  If Chapter 3 and 4 scripters name `lied_to_hen` or `promised_nell_comet` differently, alias them.
- Flags set: `said_the_number` / `lied_about_the_number` / `said_too_much`,
  `tried_to_pay_into_can` / `evened_lettie_score`, `ch5_vote_white` (integer), `corny_exiled`,
  `cash_exiled`.
- **Speaker order is fixed**: Rufus (account), Dee, Hen, Pratt, Hob, Goldie, Rufus (own), Nell, the
  twins, Pip, Lettie, Wick, Deacon, then the Captain's question, Cash, the vote, Corny.
- The ride formation is the one place in the game where per-member Trust is visualised as distance.
  Keep it legible: In the Know members visibly at his side.
- Lettie leaves for two days here; she is absent from camp in Chapter 6 until `ch6_rain_check`, where
  the notch on her hat band (`evened_lettie_score`) is the first thing she mentions, before the
  canon opener: "You cut my hat. I uncut it. Forty-one to forty." (Keeps the canon score intact.)
- No music under the trial. Fire, wind, the stones in the hat.

## New named characters in this mission
None (canon cast only).
