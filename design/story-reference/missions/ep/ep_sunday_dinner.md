# ep_sunday_dinner: Sunday Dinner

| Field | Value |
|---|---|
| Chapter | Epilogue, mission 6 of 10 (new) |
| Giver | Honoria Harrowgate (by letter to Dee) |
| Start | Turnback Hollow camp, Sunday, 5 p.m.; then the ridge roads of Hickory Hollows |
| Prerequisites | `ep_second_thoughts` |
| Unlocks | `ep_engagement_party` |
| Gang present | Everyone at camp; at the table: the Captain, Dee, Lettie, Deacon, the twins, Pip, Corny |
| Characters | Honoria, Nanny Prudence Oakes, Boone Dandridge and the Dry Creek Dandridges, Odette (Chairman endings) |
| Showcases | a dinner with Habit Checks as the minigame, a horse ride with his mother (she rides better), a horseback gunfight with trick riding |
| Length | 20 to 25 minutes |
| Reason to exist | The given family and the chosen family at one table. Ties off Honoria, Dee (her secret about the board soup) and the Hart twins, and gives Nanny Oakes her last "Elbows." |
| Best laugh | Dee, to Honoria, at the moment of recognition: "You ordered the soup." Honoria: "They'd been beastly. I'm sorry you were sacked. I'm not sorry about the soup." |

Ending tags as defined in `ep_second_thoughts`.

---

## Objectives

### 1. Preparations
**[CUTSCENE: Sunday afternoon at camp. Chaos. DEE commands the pot like a general. The CAPTAIN has
put on a clean shirt and hates it. PIP is setting a table made of three doors on six barrels. The
TWINS are arguing over what to play.]**
> **DEE:** *(to Cash, without turning)* Your mother wrote to me. *(she holds up the letter)* "Dear Mrs.
> Ruiz, I should be grateful for a seat at your table on Sunday, at five, if you will have me. I have
> heard about the stew. H.H." *(beat)* She heard about the stew.
> **CASH:** From me.
> **DEE:** What did you tell her?
> **CASH:** That it's a different stew.
> **DEE:** *(satisfied)* Good.

**Errands (any order, short):**
- **Set the table** (Pip). Cash sets it as at Harrowgate Hall without deciding to: forks outside-in,
  glasses in a diagonal. `[HABIT CHECK: refined (set it properly) / rough (spoons in a jar) | trust -2,
  witnesses: Pip, Captain]` If refined: **PIP:** "What's the little fork for?" **CASH:** "Oysters." **PIP:**
  "We don't have oysters." **CASH:** "Then it's for the principle of oysters." **CAPTAIN:** *(watching)*
  "Leave it. She'll like it. I hate that she'll like it."
- **Find something to wear** (the Captain). She asks Cash, privately, whether her hat is "too much army".
  It is from no army. **CASH:** "It's perfect." **CAPTAIN:** "You're lying." **CASH:** "It's perfect for
  *you*." **CAPTAIN:** "...That's worse and I'll take it."
- **Fetch Deacon** from his chair by the creek; he walks slowly with the stick. He takes Cash's arm and
  does not mention it.

### 2. The guests
**[A carriage on the hollow road. HONORIA steps down in a plain riding habit, no jewels but one: a
small diamond horseshoe at her throat. Behind her, eighty-one and upright as a fence post, NANNY
PRUDENCE OAKES. The camp goes silent. SERGEANT trots up and drops a velvet slipper at Honoria's feet.]**
> **HONORIA:** *(looking down at it)* That's Cornelius's.
> **CASH:** Grisewood.
> **HONORIA:** *(nodding, as if that explains everything, which it does)* Grisewood.
> **NANNY OAKES:** *(scanning the camp, then fixing on Cash)* Cornelius.
> **CASH:** Nanny.
> **NANNY OAKES:** Elbows.
**[CASH's elbows, at his sides, somehow straighten further. Every member of the gang straightens their
elbows too, without knowing why.]**

Ending openings:
- `[CHAIRMAN+]` **HONORIA:** "I came in your car, darling. Odette let me drive. I'm very bad. I'm told I
  took the Coalbrook curve at forty." **ODETTE** *(white, behind her)*: "Forty-four, ma'am."
- `[CHAIRMAN-]` **HONORIA** greets every member of the gang by name, warmly, and Cash last. **HONORIA:**
  "I'm not here to see the Chairman. I'm here to see my son. *(beat)* Let me know if he arrives."
- `[COUSIN]` **HONORIA:** "Winifred sends her love and an agenda. I've thrown away the agenda."
- `[PEOPLE]` **HONORIA:** "I came on the People's Line. I paid my fare. Nell tried to refuse it. I insisted.
  We had words. I won. *(beat)* We stopped two hundred metres short of the halt. Somebody must have been
  braking."
- `[WALKOUT±]` **HONORIA:** "I sent a telegram. 'Proud of you. Still cross. Write.' You didn't write. So
  here I am. Still cross. Still proud. *(she kisses his cheek)* Mainly hungry."

### 3. Seating
```choice
id: ep_sunday_dinner.seating
prompt: "DEE: Where's she sitting? I'm not doing a chart. I'm not Mrs. Marchbanks."
witnesses: [chr_dee, chr_captain]
options:
  - key: a
    label: "Next to the Captain."
    tag: kind
    line: "CASH: Next to the Captain. Head of the table. Both of them."
    reply:
      - "CAPTAIN: (to Honoria, very formal, very stiff) Mrs. Harrowgate."
      - "HONORIA: (equally formal) Captain Thorne. (beat) Which war?"
      - "CAPTAIN: (a flicker) Which would you like?"
      - "HONORIA: (sitting) Oh, I'm going to like you."
    effects: {trust: 2, loyalty: {chr_captain: 2}, flags_set: [honoria_beside_captain, amends_captain]}
  - key: b
    label: "Next to Dee."
    line: "CASH: Next to Dee. Nearest the pot."
    reply:
      - "DEE: (narrowing her eyes) Why me?"
      - "CASH: You'll make sure she eats."
      - "DEE: (to Honoria, already ladling) Sit. Eat. You're thin as your son."
    effects: {loyalty: {chr_dee: 2}, flags_set: [honoria_beside_dee]}
  - key: c
    label: "By correct precedence."
    tag: refined
    line: "CASH: (automatically) A dowager outranks a captain of no army. She's on the host's right. Nanny opposite. The Captain is host."
    reply:
      - "CAPTAIN: (slowly) I'm the host?"
      - "CASH: It's your table."
      - "CAPTAIN: (looking at the three doors on six barrels, then at Honoria) ...It is my table."
      - "NANNY OAKES: (approving, barely) Hm."
    effects: {trust: -2, loyalty: {chr_captain: 1}, flags_set: [seated_by_precedence]}
```

### 4. Dinner (the Habit Check minigame)
**[The table at dusk. Lanterns on poles. The twins play softly. Everyone has a tin plate, except
Honoria, who also has a tin plate, which she has asked for specifically.]**

Dinner plays as a sequence of four Habit Checks, each witnessed by both families. Each refined
action pleases Nanny Oakes and costs Trust (the gang teases); each rough action pleases the gang and
makes Nanny's eyebrow rise. The player can deliberately balance them. The scoring meter on screen is
**Nanny's Eyebrow** (it rises with rough actions). If the eyebrow reaches the top, Nanny says "Cornelius.
Elbows." and the whole table, gang included, freezes. This is not a fail; it is the joke.

1. `[HABIT CHECK: refined (stand when Honoria sits) / rough (stay seated) | trust -2 refined, eyebrow +1 rough]`
   If refined: every man at the table stands up a beat after him, confused. Pip stands twice.
2. `[HABIT CHECK: refined (napkin on lap; there is no napkin; he uses a page of Pratt's cheap volume G) / rough (sleeve) | trust -2 / eyebrow +1]`
   **PRATT:** *(watching his page go)* "That was 'Gall bladder to Gazelle'. Again." **HONORIA:** "Does he do
   that often?" **PRATT:** "It's the only page he'll use."
3. `[HABIT CHECK: refined (praise the stew in French) / rough (ask for seconds with his mouth full) | trust -2 / eyebrow +1]`
   If refined: **DEE:** "What'd he say?" **HONORIA:** "He said it's the best thing he's eaten in his life."
   **DEE:** *(to Cash)* "Did you?" **CASH:** "I did." **DEE:** "Say it in English." **CASH:** "It's the best thing
   I've eaten in my life." **DEE:** *(going back to the pot, fast, face hidden)* "It's a different stew."
4. `[HABIT CHECK: refined (elbows off the table) / rough (elbows on) | trust -2 / eyebrow +2]`
   Nanny Oakes watches him. The whole gang watches him.

### 5. The soup
**[HONORIA tastes the stew. She stops. She tastes it again. She looks up at DEE across the pot.]**
> **HONORIA:** Saffron. And a little burnt orange peel.
> **DEE:** *(very still)* That's right.
> **HONORIA:** I've had this before. *(beat)* Not stew. Soup. The Harrowgate Hotel, Grand Terminus,
> 1880. The Board's annual dinner. A soup nobody ordered.
> **DEE:** *(putting down the ladle)* Somebody ordered it.
> **HONORIA:** *(a long breath)* I did. They'd been beastly to the waiters all evening. Thaddeus sent back
> the fish twice. Fitzwalter-Vane threw a roll. I went down to the kitchen and asked the best cook there
> for something they'd hate. *(beat)* I'm sorry you were sacked. I'm not sorry about the soup.
**[Silence. The gang looks from one to the other. DEE stares at Honoria for a very long time. Then she
picks up the ladle and refills Honoria's plate to the brim.]**
> **DEE:** Brassington cried.
> **HONORIA:** He did. Into his waistcoat. *(she raises her tin cup)* To the soup.
> **DEE:** *(raising the ladle)* To the soup.

```choice
id: ep_sunday_dinner.toast
prompt: "CAPTAIN: (standing, cup raised) Somebody say something. I'm not doing a Step at dinner."
witnesses: [chr_captain, chr_dee, chr_lettie, chr_deacon, chr_pip, chr_amos, chr_absalom]
options:
  - key: a
    label: "To Dee."
    tag: kind
    line: "CASH: To Dee. Who fed us when we couldn't pay and fed the Board when they didn't deserve it."
    reply:
      - "GANG: (with real feeling) To Dee."
      - "DEE: (not turning round from the pot) Sit down. Eat. All of you. (beat) Thank you."
    effects: {trust: 3, loyalty: {chr_dee: 3}, flags_set: [toast_dee, amends_dee]}
  - key: b
    label: "A toast in Latin."
    tag: refined
    line: "CASH: (rising) Amicis absentibus, et praesentibus, et coquae."
    reply:
      - "PRATT: (at once) What's coquae?"
      - "CASH: The cook."
      - "PRATT: (moved, to Dee) He did a Latin for you."
      - "DEE: Tell him to do an English one."
      - "NANNY OAKES: (quietly, to Honoria) His declensions held."
      - "HONORIA: They always did."
    effects: {trust: -1, loyalty: {chr_dee: 1, chr_pratt: 1}}
  - key: c
    label: "Drink."
    tag: rough
    line: "CASH: (lifting the cup) Drink."
    reply:
      - "GANG: DRINK."
      - "HONORIA: (draining her cup, banging it on the door-table) Drink."
      - "NANNY OAKES: (after a beat, sipping) ...Drink."
    effects: {trust: 2}
```

### 6. The twins
**[After dinner. AMOS and ABSALOM tune up. HONORIA watches them with the professional interest of a
woman who once rode in a ring with a band.]**
> **HONORIA:** You two hate each other's instruments.
> **AMOS:** *(startled)* How'd you know?
> **HONORIA:** Twelve years with Signor Benedetti's Equestrian Circus. The cornet hated the drum. They
> were brothers too. *(beat)* Swap.
> **ABSALOM:** Swap?
> **HONORIA:** Amos plays the harmonica. Absalom plays the fiddle. One tune.
> **AMOS:** I don't—
> **HONORIA:** *(in the voice of a ringmistress)* Swap.
**[They swap. AMOS puts the harmonica to his lips with distaste. ABSALOM tucks the fiddle under his chin
as if it might bite. They play the Ballad. Slowly. It is the most beautiful the Ballad has ever sounded.
Nobody speaks. They finish. They look at each other in horror.]**
> **AMOS:** *(furious)* That was good.
> **ABSALOM:** *(more furious)* That was *really* good.
> **AMOS:** I'm never doing that again.
> **ABSALOM:** We're doing it every Sunday.
- **Twins' tie-off:** Honoria offers them a winter season with the Benedetti circus, which winters this
  year in Second Thoughts. They agree on the condition that they never play each other's instruments in
  public. They will, by `ep_last_invitation`, be playing each other's instruments in public.

### 7. A ride with his mother
**[Night. Full moon. HONORIA, already mounted on a tall grey, looks down at Cash.]**
> **HONORIA:** Ride with me. I want to see the ridge. I want to see if you've learned to sit a horse.
- **Ride** along the moonlit ridge road. Honoria rides better than he does (she sets the pace; keep within
  30 m; she takes jumps he must take too; she laughs at him when he goes around).
> **HONORIA:** Heels down, darling. You ride like a man who learned from a book.
> **CASH:** I learned from Fontcourt.
> **HONORIA:** Fontcourt learned from a book.

**Ambush.** At the Dry Creek fork, riders come out of the laurels: **BOONE DANDRIDGE** and the Dry Creek
Dandridges, a family of hill robbers who heard that the Harrowgate widow was dining in the hollow with
diamonds on.
> **BOONE:** Evening, ma'am. That's a mighty pretty horseshoe.
> **HONORIA:** *(looking at him with interest)* It is, isn't it? It was a gift. From a lion tamer.
> **BOONE:** We'll take it.
> **HONORIA:** *(to Cash, quite calm)* Darling. Do you still have that revolver with the crest filed off?
> **CASH:** Yes.
> **HONORIA:** Good. *(she stands up on her saddle)*

**Horseback gunfight** (moonlit, running): Boone's eight riders chase along the ridge and through the
Dry Creek bottoms. **Honoria fights as a trick rider**: standing in the saddle, hanging off the side to
fire under her horse's neck, switching horses mid-gallop when hers is winged. She is an AI ally with
outstanding accuracy and terrible self-preservation; the player must cover her. Fontcourt in FOCUS
says, for the only time: "Your mother, young master. Look at your *mother's* elbow."

**Barks.**
- **HONORIA:** "Two on your left, darling! *Your* left! Your father never knew his left either!"
- **HONORIA** *(hanging off her saddle)*: "This is called the Widow's Drag! I was *famous* for it! In four counties!"
- **BOONE:** "She's standing on her HORSE! Why is she standing on her horse?" **DANDRIDGE:** "She's a *circus*, Boone!"
- **CASH:** "Mother! Sit DOWN!" **HONORIA:** "*No!*"

**[Boone, disarmed, unhorsed, sits in the creek. HONORIA rides a slow circle around him and leans down.]**
> **HONORIA:** You came for a horseshoe. *(she unpins it and tosses it to him)* Have it. It'll remind you
> of the night an old woman stood on a horse at you. *(beat)* Now go home. And eat something.
> **BOONE:** *(staring at the diamond)* ...Yes, ma'am.

### 8. On the ridge
**[The ridge top, the hollow below, the camp's lanterns, the town's lights on its two hills. HONORIA
and CASH sit their horses side by side, breathing hard.]**
> **HONORIA:** Your father never once rode with me. Thirty years. He sent a memorandum once, *re: the
> possibility of a ride*. I framed it. *(beat)* I'm glad I lived long enough to be ambushed with you.

Ending lines, then the last choice:
- `[CHAIRMAN+]` **HONORIA:** "You sit in his chair. You don't sit in it like him. I check, you know. I read
  the minutes. You've never once used the word *regrettable*."
- `[CHAIRMAN-]` **HONORIA:** "I'm leaving the Hall, Cornelius. Signor Benedetti's daughter runs the circus
  now. She's offered me the ring. *(beat)* I didn't marry a railroad to watch my son become one."
- `[COUSIN]` / `[HORSE]` **HONORIA:** "Winifred is going to be a better Chair than your father, than
  Thaddeus, than you. *(beat)* You knew that. That's why you gave it to her. That's the first thing you
  ever did that your father would have understood." `[HORSE]` adds: "And the horse. I understood the
  horse completely."
- `[PEOPLE]` **HONORIA:** "A brakeman. My son. *(a delighted laugh, the circus laugh)* I'm going to tell
  everyone at the club."
- `[WALKOUT±]` **HONORIA:** "You didn't say 'present'. I was in the gallery. I was so angry I had to sit on
  my hands. *(beat)* And then you laughed, walking out, and I hadn't heard you laugh since you were
  nine."

```choice
id: ep_sunday_dinner.mother
prompt: "HONORIA: What do you want me to do now, darling? You've never asked me for anything. Ask."
witnesses: []
options:
  - key: a
    label: "Ride in the circus."
    tag: kind
    line: "CASH: Ride. In the ring. Every night. I want to watch."
    reply:
      - "HONORIA: (very quietly) Do you mean it?"
      - "CASH: I'll be in the front row. I'll bring the gang. Pip will try to rob the lion tamer."
      - "HONORIA: (laughing, then not, then laughing) Oh, Cornelius."
    effects: {honor: 2, flags_set: [honoria_circus, amends_honoria]}
  - key: b
    label: "Stay near me."
    line: "CASH: Stay. In Second Thoughts. Near."
    reply:
      - "HONORIA: In a town that can't make up its mind?"
      - "CASH: You'd fit in. You'll change yours every week."
      - "HONORIA: (looking down at the lights on the two hills) ...The Reconsidered Arms has a very nice top floor."
    effects: {honor: 1, flags_set: [honoria_stays, amends_honoria]}
  - key: c
    label: "Write to me."
    tag: half_truth
    line: "CASH: Write to me. I'll write back this time. Every week."
    reply:
      - "HONORIA: (taking off one glove, holding out her bare hand) Shake on it. Like your outlaws do."
      - "(CASH shakes her hand.)"
      - "HONORIA: (not letting go) I'll know if you don't. I'll know by Thursday."
    effects: {honor: 1, flags_set: [honoria_letters]}
```
- In `[CHAIRMAN-]`, option a is the only one that sets `amends_honoria` (she leaves the Hall either way;
  only (a) means he's coming to watch).
- **[CUTSCENE: they ride back down the ridge at a walk. Honoria in the lead. Cash, without being asked,
  puts his heels down.]**
- **Mission complete.** Text: *Some invitations you answer.*

---

## Fail conditions
| Trigger | Result |
|---|---|
| Honoria downed | Fail: "She'd have stood up on the next horse. You should have been on the left." Restart at the ambush. |
| Cash falls more than 150 m behind Honoria during the ride | Fail: "She's gone on ahead. She always did." Restart the ride. |
| Cash downed | Standard. |

## Optional and ambient lines
- **NANNY OAKES** *(to Pip, who is copying Cash's posture)*: "Not you. You're fine. You're *delightful*. Keep your elbows wherever you like." **PIP:** *(devastated)* "But I *practised*."
- **NANNY OAKES** *(to Lettie, after watching her shoot a lantern-moth off a pole)*: "Young woman. Do you read?" **LETTIE:** "Yes." **NANNY OAKES:** "Good. Most people who can shoot like that can't."
- **DEACON** *(to Honoria)*: "Ma'am, I met your husband once. At a line opening. He shook my hand and said my name." **HONORIA:** "He did that. He practised it. He had a book of names." **DEACON:** *(a long silence)* "...Mine was in it?" **HONORIA:** "Every man who laid track for him was in it." *(Deacon takes this away to think about. It is completed in `ep_under_the_track`.)*
- **CORNY** *(asleep at the table)*: wakes at Honoria's voice. **HONORIA:** "Agent Webb. I believe I've been paying your salary for three years." **CORNY:** "Certainly, ma'am. I've been very vigilant." **HONORIA:** "You've been asleep since the soup." **CORNY:** "*Vigilantly.*"
- **BOONE** *(if met later in Second Thoughts, wearing the horseshoe on his hat)*: "Your ma's a *circus*, mister."

## Cover / honor
| Event | Trust | Honor |
|---|---|---|
| Table set refined | -2 | |
| Seating: Captain / Dee / precedence | +2 / 0 / -2 | |
| Dinner Habit Checks, refined (each) | -2 | |
| Toast: Dee / Latin / drink | +3 / -1 / +2 | |
| Mother: circus / stay / write | | +2 / +1 / +1 |

## Rewards
- **Benedetti's Circus** winter quarters open in Second Thoughts: trick-shooting and trick-riding
  activities (Honoria as rival; beat her for the **Ringmistress's Spurs**, horse handling bonus).
- **Dee's Saffron** (camp upgrade: stew restores 25% more).
- Twins' new camp tune (the swapped-instrument Ballad).

## Notes for builders
- Nanny's Eyebrow meter appears only in Objective 4 and has no fail state.
- Honoria as AI ally: accuracy 0.9, exposure high; she breaks cover to do tricks. Keep her downable but
  give her a 2x health pool so the fight is a test of covering, not babysitting.
