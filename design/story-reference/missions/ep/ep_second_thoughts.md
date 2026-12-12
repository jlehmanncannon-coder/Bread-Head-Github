# ep_second_thoughts: Second Thoughts

| Field | Value |
|---|---|
| Chapter | Epilogue, mission 1 of 10 |
| Giver | the Captain (Chairman endings: **Miss Odette Loxley-Brede**, Cash's private secretary) |
| Start | The approach to Second Thoughts, Hickory Hollows (by rail, by horse, or on the People's Line, per ending) |
| Prerequisites | `ch7_the_ride` and the credits. Title card: **"ONE YEAR LATER."** |
| Unlocks | Free roam of the whole Territory. Opens `ep_the_jug_line`, `ep_bloodlines`, `ep_volumes_n_to_z`, `ep_sunday_dinner` (any order) |
| Characters | Cash, the whole surviving gang, Odette (Chairman), Honoria, Corny, Stationmaster Jethro Kell, Mayor Cassius Pell, Mrs. Clotilde Voke, Mrs. Vashti Quarles, Sergeant, Biscuit |
| Showcases | social, free roam, a light rooftop chase (Pip), the final accurate verse of the Ballad |
| Length | 15 to 20 minutes |
| Reason to exist | The "where are they now" tour, played rather than read. Answers the epilogue's question, *What did he do with it?*, in the first ten minutes, then hands the player the map. |
| Best laugh | Pip, now fifteen, bows to a lady, kisses her glove, and robs her, perfectly. **MRS. VOKE:** "What a charming young man." *(She checks her wrist. No bracelet.)* "What a *charming* young man." |

## Ending variants (applies to every epilogue script)
Set at `ch7_roll_call`. Scripts mark lines with these tags; untagged lines play in every ending.

| Tag | Condition | One line |
|---|---|---|
| `[CHAIRMAN+]` | `ending == 'chairman_high'` (took the Chair, honor >= 0 at roll call) | He governs. Fridays, the gang robs one of his trains by arrangement. |
| `[CHAIRMAN-]` | `ending == 'chairman_low'` | He became a baron. The gang are his enemies. He is very clean and very alone. |
| `[COUSIN]` | `ending == 'cousin' \|\| ending == 'horse'` | Winnie holds the Chair. Cash rides with the gang, an outlaw. |
| `[HORSE]` | `ending == 'horse'` | Overlay on `[COUSIN]`: Biscuit is Chair Emerita. Extra lines only. |
| `[PEOPLE]` | `ending == 'peoples_line'` | The gang owns the Big Lonesome Branch. Cash is its worst brakeman. |
| `[WALKOUT+L]` | `ending == 'walk_out_ledger'` | Thaddeus took the Chair; his arrest is coming (`ep_due_process`). |
| `[WALKOUT-L]` | `ending == 'walk_out_bleak'` | Thaddeus holds the Chair. Everything is as bad as before. Cash is having a lovely time. |

**Cover is retired** (bible 6.1). Habit Checks still fire; in the epilogue their deltas apply to **Trust**
(gang witnesses) or to the mission's outsiders, as marked. In `[CHAIRMAN-]`, epilogue choices tagged
`amends_<member>` move that member to Cash's picnic blanket in `ep_last_invitation`.

## Location: Second Thoughts
A hill town on the Hickory River, built across two hills joined by a footbridge, because the founders
could not agree which hill. The church has been moved twice. The town sign: *SECOND THOUGHTS. "Welcome!
Or perhaps not."* Under it, in fresh paint: *POP. 611 (PROVISIONAL).* The *Second Thoughts Gazette*
office, the Reconsidered Arms hotel, a station halt on the H.T. Hickory Branch, and, in the hollow below
town, the gang's camp: **Turnback Hollow**, a creek bend under hickories, with a still-shaped silence
where the Hollow Jug Society's land begins.

---

## Objectives

### 1. Arrive (ending-dependent opening)
**[CUTSCENE: autumn. Hickory leaves, red and brown. A long slow pan over wooded hills to a sad fiddle.
TITLE CARD: "The Territory, 1894. Every man out here is running from something." Beat. "Some of them
stopped."]**

**[VARIANT `[CHAIRMAN+]`: aboard the Chairman's car, Hickory Branch, 11:52 on a Friday.]**
**[The Directors' Car, maroon and gilt. CASH sits at a desk under a portrait of his grandfather. He wears
a perfect suit and, under the desk, his old boots. ODETTE LOXLEY-BREDE, his private secretary, stands
with a ledger and a stopwatch.]**
> **ODETTE:** Eleven fifty-two, sir. The robbery is scheduled for noon.
> **CASH:** I know.
> **ODETTE:** You've put your gun belt on over the waistcoat again, sir.
> **CASH:** It's Friday.
> **ODETTE:** The Board has asked me to ask you, again, whether the Chairman of the Harrowgate
> Transcontinental ought to be robbed by appointment.
> **CASH:** Tell the Board it's the only meeting I never miss.
**[Gunshots outside. The train brakes. CASH steps out to the observation platform at the back, and
sits on the rail to watch. Riders pour down the cut: the Grim Particulars, masked, in perfect
formation. NELL is driving a buckboard alongside. The CAPTAIN rides up to the caboose.]**
> **CAPTAIN:** Stand and deliver, Mr. Chairman.
> **CASH:** Afternoon, Captain. Strongbox is in the express car. Eleven hundred dollars. It's a light week.
> **CAPTAIN:** *(writing a receipt against her saddle)* Step Nine, children.
> **GANG:** *(from all around the train, with real enthusiasm, for the first time in the game)* STEP NINE!
> **CASH:** You sounded happy.
> **CAPTAIN:** We've been practising. *(hands up the receipt)* See you at camp. Leave the suit on the train.

**[VARIANT `[CHAIRMAN-]`: the same car, the same Friday. Nobody comes.]**
**[The Directors' Car. CASH, immaculate, Scrubbed (permanent, now). Through the window: the cut, empty.
ODETTE checks her stopwatch.]**
> **ODETTE:** Twelve o'clock, sir.
> **CASH:** Wait.
> **ODETTE:** *(a minute)* Twelve-oh-one.
> **CASH:** They used to be punctual.
> **ODETTE:** Sir, they were never punctual. They were *there*. *(beat; she hands him a letter)* This
> came to the Grand Terminus office. It's addressed to "The Rich Boy, c/o His Railroad".
**[The letter, in the Captain's hand: *We are in Hickory Hollows. Don't come. — A.T.*]**
> **CASH:** *(folding it)* Tell the driver to stop at Second Thoughts.
> **ODETTE:** It says "don't come", sir.
> **CASH:** She underlined *Hollows*. She never underlines anything she doesn't want found.

**[VARIANT `[COUSIN]` / `[WALKOUT+L]` / `[WALKOUT-L]`: on horseback, the ridge road.]**
**[CASH rides Biscuit along the ridge in his old clothes, muddier than ever. A wanted poster flaps on a
hickory. In `[COUSIN]` it reads $500 and the sketch has noble cheekbones. In `[WALKOUT-L]` it reads
$2,000 and the sketch has, somehow, better cheekbones. He tips his hat to it.]**
> **CASH:** *(to Biscuit, in French, quietly)* Nous y sommes, ma chère. Try to look cheap.
**[`[HORSE]` only: Biscuit wears a small brass badge on her bridle: *CHAIR EMERITA, H.T.* She is
unbearable about it. She will not step in puddles.]**
**[`[WALKOUT-L]` only: the Second Thoughts halt is boarded up. Sign: *BRANCH CLOSED (FOR NOW). (FOR GOOD.)
(UNDER REVIEW.)* By order of the Acting Chairman, Plan of Consolidation, Phase Two.]**

**[VARIANT `[PEOPLE]`: on the footplate of the People's Line, first run of the Hickory Extension.]**
**[A battered tank engine, freshly painted, pulling three cars. On every car, in white letters: *THE
PEOPLE'S LINE. COMPANY RULE ONE: HORSES RIDE FREE.* Horses lean out of the passenger windows. NELL drives,
goggles on, crying a little. CASH, in a brakeman's cap that does not fit, stands at the brake wheel on
the last car.]**
> **NELL:** *(down the speaking tube)* Brake in three. Two. Brake.
**[CASH brakes. The train stops. The station is two hundred metres away.]**
> **CASH:** Is that a lot?
> **NELL:** *(down the tube)* Yes.
> **CASH:** It's less than last time.
> **NELL:** Last time we were in a different county.
**[Passengers file off and walk the two hundred metres to the platform without complaint. They are
used to it. One horse gets off on its own.]**

### 2. Second Thoughts (walk into town)
- Free walk through town. **STATIONMASTER JETHRO KELL** meets him on the platform (or, `[WALKOUT-L]`,
  on the boarded platform, out of habit). He wears two watches.
> **KELL:** Welcome to Second Thoughts. Or perhaps not. *(checks both watches)* You're early. Or late. I
> keep two in case I change my mind.
> **CASH:** Which one's right?
> **KELL:** Ask me tomorrow.

- `[CHAIRMAN+]` / `[CHAIRMAN-]`: Kell recognises the Chairman and panics: he bows, then un-bows, then bows
  again. `[HABIT CHECK: refined (bow back) / rough (nod) | -2 trust, witness: Odette only, no effect; the
  gag is that Odette writes it down]`
> **ODETTE:** *(writing)* "Chairman bowed to stationmaster. Stationmaster bowed to Chairman. Stationmaster
> bowed again." Do I minute the third bow, sir?
> **CASH:** It was a good bow.

- **MAYOR CASSIUS PELL** stands on a crate outside the *Gazette* with a sash that reads *MAYOR* with
  *(ON REFLECTION)* stitched under it.
> **PELL:** Citizens! I have reconsidered my reconsideration! I am mayor again!
> **TOWNSFOLK:** *(scattered, polite)* Hooray. For now.
- **MRS. VASHTI QUARLES** of the *Gazette* hands Cash the morning edition. Headline varies:
  - `[CHAIRMAN+]` HARROWGATE CHAIRMAN ROBBED AGAIN; CALLS IT "A STANDING ARRANGEMENT." (CORRECTION: A SITTING ONE. HE WAS SITTING.)
  - `[CHAIRMAN-]` HARROWGATE CHAIRMAN CLOSES FOUR BRANCHES; "REGRETTABLE," HE SAYS. (CORRECTION: HE DID NOT SAY IT. HE HAD IT SAID.)
  - `[COUSIN]` MISS HARROWGATE'S TRAINS ARRIVE ON TIME FOR ELEVENTH MONTH; BOARD "CONFUSED, PLEASED"
  - `[HORSE]` adds: MARE CASTS DECIDING VOTE ON OATS
  - `[PEOPLE]` PEOPLE'S LINE REACHES SECOND THOUGHTS; STOPS SHORT OF IT
  - `[WALKOUT+L]` MARSHAL "CLOSE" ON ACTING CHAIRMAN; ACTING CHAIRMAN "VERY RELAXED"
  - `[WALKOUT-L]` CONSOLIDATION PHASE TWO "PROCEEDING EFFICIENTLY"; HEIR "HAVING A LOVELY TIME," SAY WITNESSES
> **VASHTI:** Tomorrow's edition corrects today's. Thursday's corrects tomorrow's. By Sunday we usually
> have it right, and by Monday nobody cares. That's journalism, Mr. Calloway. *(In Chairman endings: "Mr.
> Harrowgate." She corrects herself. "Mr. Calloway." She corrects herself again. "Sir.")*

### 3. Pip (the best laugh, then a chase)
**[Main street. PIP, fifteen, taller, a real hat, a waistcoat he has clearly stolen, walks toward an
elegant lady stepping down from a carriage: MRS. CLOTILDE VOKE. He stops. He sweeps off his hat. He
bows, exactly as Cash would. He takes her gloved hand and kisses the air above it.]**
> **PIP:** Ma'am. The Territory is honoured.
> **MRS. VOKE:** *(delighted)* What a charming young man.
**[PIP replaces his hat and walks on. MRS. VOKE checks her wrist. No bracelet.]**
> **MRS. VOKE:** What a *charming* young man.
> **PIP:** *(walking past Cash, not stopping, low)* Manners are fine, actually. You just have to use
> them on the right people.
- **Objective: catch Pip.** A short rooftop and alley chase across both hills and the footbridge (Pip is
  fast, knows the town, and taunts in Cash's voice). Catch him at the church, which is on rollers.

```choice
id: ep_second_thoughts.bracelet
prompt: "PIP: (out of breath, holding up the bracelet) You taught me that bow."
witnesses: [chr_pip]
options:
  - key: a
    label: "Give it back to her."
    tag: kind
    line: "CASH: Give it back. With the bow. The whole bow."
    reply:
      - "PIP: (crestfallen, then thinking) ...She'll think I'm even more charming."
      - "CASH: That's the trick."
      - "PIP: That's a TERRIBLE trick. That's a GREAT trick."
    effects: {honor: 3, loyalty: {chr_pip: 1}, flags_set: [pip_returned_bracelet]}
  - key: b
    label: "Your form was off."
    tag: refined
    line: "CASH: You bent from the neck. Bend from the waist. A gentleman's spine is a ruler."
    reply:
      - "PIP: (bending from the waist) Like this?"
      - "CASH: Like that."
      - "PIP: (looking at the bracelet) So I keep it?"
      - "CASH: You keep the lesson. Give her the bracelet."
      - "PIP: (bowing perfectly, to nobody, practising) That's the same thing as A with extra steps."
    effects: {honor: 2, loyalty: {chr_pip: 2}, flags_set: [pip_returned_bracelet]}
  - key: c
    label: "Split it."
    tag: rough
    line: "CASH: Half."
    reply:
      - "PIP: (thrilled, then suspicious) You don't need half. You've got... (gestures at everything)"
      - "CASH: It's not about need. It's the principle."
      - "PIP: What principle?"
      - "CASH: Step Four. Take what's ours. Leave a receipt."
      - "PIP: (writing a receipt on the back of a wanted poster) I'm gonna be so good at this."
    effects: {honor: -3, money_usd: 6, loyalty: {chr_pip: 1}}
```

### 4. Who first? (the main choice)
**[CUTSCENE: the footbridge at sunset, between the two hills. Four people are waiting for him in four
places, and he can see all of them from here: smoke from the CAPTAIN's tent in the hollow; LETTIE on the
church roof with a rifle across her knees; CORNY asleep in a chair on the Reconsidered Arms porch; and in
the hotel's top window, HONORIA, watching him through opera glasses, not pretending otherwise.]**

```choice
id: ep_second_thoughts.who_first
prompt: "Four people are waiting. Who do you go to first?"
witnesses: []
options:
  - key: a
    label: "The Captain."
    line: "(CASH rides down into the hollow.)"
    reply:
      - "CAPTAIN: (not looking up from her map) You came to me first."
      - "CASH: You're in charge."
      - "CAPTAIN: (a long breath, pleased, hiding it) Sit. There's a Step Thirteen and I need somebody who can read the small print."
    effects: {trust: 3, loyalty: {chr_captain: 2}, flags_set: [ep_first_captain, amends_captain]}
    goto: visit_captain
  - key: b
    label: "Lettie."
    line: "(CASH climbs the church. It shifts on its rollers. He keeps climbing.)"
    reply:
      - "LETTIE: (not turning) Forty-one to forty. You haven't shot all year. I can tell from here."
      - "CASH: How?"
      - "LETTIE: You climbed up the side with the ladder."
    effects: {trust: 3, loyalty: {chr_lettie: 2}, flags_set: [ep_first_lettie, amends_lettie]}
    goto: visit_lettie
  - key: c
    label: "Corny."
    line: "(CASH sits down in the empty chair next to CORNY's.)"
    reply:
      - "CORNY: (eyes closed) Evening, Cash."
      - "CASH: You're asleep."
      - "CORNY: I am resting my eyes in a retired manner. I'm considering an offer. Two, actually. I'd like your advice and then I'd like to ignore it."
    effects: {trust: 2, loyalty: {chr_corny: 3}, flags_set: [ep_first_corny]}
    goto: visit_corny
  - key: d
    label: "Your mother."
    line: "(CASH knocks on the top-floor door of the Reconsidered Arms.)"
    reply:
      - "HONORIA: (opening it before the second knock) You knocked. Your father never knocked. He sent a memorandum to say he was outside."
      - "CASH: Hello, Mother."
      - "HONORIA: Stand up straight. Come in. In that order."
    effects: {loyalty: {chr_captain: -1}, flags_set: [ep_first_mother]}
    goto: visit_mother
```
- The first visit plays in full (below). The other three then play as short scenes in any order; the
  map shows all four markers. The first visit also chooses the opening shot of the epilogue's credits
  in `ep_last_invitation` (builders: store `ep_first_*`).

#### visit_captain: the Captain's tent
**[The CAPTAIN's tent. The map table now carries a real survey map, not a dream. On it, the coffee can.]**
- `[PEOPLE]`
> **CAPTAIN:** Hickory Extension's open. Forty-one miles of track, owned by the people who ride it, running
> everywhere nobody ever wanted to go. *(she taps the map)* We're losing four dollars a week.
> **CASH:** Virgil?
> **CAPTAIN:** No. We're just bad at it. Isn't that wonderful? It's *ours* and we're bad at it.
- `[CHAIRMAN+]`
> **CAPTAIN:** Eleven hundred on a light week. You know I could take the whole train.
> **CASH:** You could.
> **CAPTAIN:** I like that you know I could. *(beat)* The Hickory farms got their mortgages back. Your
> Board voted for it. Ogilvy was asleep. That's the only reason it was unanimous.
- `[CHAIRMAN-]`
> **CAPTAIN:** *(standing, hand near her gun, not drawing)* I told you not to come.
> **CASH:** You underlined Hollows.
> **CAPTAIN:** *(a long silence)* ...I underline everything when I'm angry. *(sits)* You closed the
> Coalbrook branch, Cash. Forty families. I watched them load their furniture onto your train, and pay
> you the fare to leave.
> **CASH:** *(quiet)* I didn't know the number.
> **CAPTAIN:** You always know the number.
- `[COUSIN]` / `[WALKOUT+L]`
> **CAPTAIN:** Look at this. *(the coffee can)* Four hundred and twelve dollars. A year ago it was four
> hundred and twelve dollars. *(beat)* I haven't needed it. Isn't that strange? A whole year of being
> happy and I didn't save a cent.
- `[WALKOUT-L]`
> **CAPTAIN:** Consolidation's in the Hollows now. Phase Two. Your uncle's men are calling in the farms
> one county at a time. *(cheerful)* So we're robbing him one county at a time. It's very efficient. He'd
> be proud.
- All endings close:
> **CAPTAIN:** There's a Step Thirteen. I'll need you for it. *(beat)* Not yet. Go say your hellos.
> Then come back and eat, before Dee does it by force.

#### visit_lettie: the church roof
**[LETTIE on the ridge of the church roof, hat on her knee. The hat band is crowded with tally marks.
It has a second hat band now, sewn on below the first.]**
> **LETTIE:** I read a book this year. Out loud. In front of people.
> **CASH:** Which book?
> **LETTIE:** Doesn't matter which book. I read it to the Captain when her eyes got tired. *(beat)* Took me
> eleven months to do it in front of anybody. Took you six years. I'm still winning.
- `[CHAIRMAN-]` she does not look at him:
> **LETTIE:** You wrote me a letter. Typed. Signed by your secretary *for* you. "The Chairman thanks you
> for your correspondence." *(beat)* I wrote you nine pages, Cash. In my best hand.
> **CASH:** I didn't open them.
> **LETTIE:** *(finally looking at him)* I know. They came back to me unopened. In a nicer envelope.
- All other endings close:
> **LETTIE:** There's a contest before you leave. A real one. Not the rain one.
> **CASH:** The rain one counted.
> **LETTIE:** *(standing; the roof sways on its rollers)* Don't say it was the rain.

#### visit_corny: the hotel porch
> **CORNY:** The agency has asked me to come back. Senior Agent. Mr. Wren is retiring. *(beat)* The gang
> has asked me to stay. Lookout. *(beat)* One of those jobs requires that I never nap. The other requires
> that I appear to nap at all times.
> **CASH:** Which do you want?
> **CORNY:** I'd like to want the right one. Certainly. *(he closes his eyes)* I'll tell you at the picnic.
> **CASH:** What picnic?
> **CORNY:** *(eyes closed)* Oh dear. You haven't been invited yet. Forget I said anything. I'm asleep.

#### visit_mother: the Reconsidered Arms
**[HONORIA's rooms, top floor. A riding crop on the table, a tea tray, a stack of letters addressed to
*Master Cornelius, c/o Any Post Office*. They are all stamped RETURNED, FOUND.]**
> **HONORIA:** The post offices sent them all back. Two hundred and sixty-one. Your Mr. Kell delivered
> them in a wheelbarrow. *(beat)* I'm going to make you read them.
> **CASH:** All of them?
> **HONORIA:** One a week. It'll take you five years. That's how long you made me write them.
- `[CHAIRMAN-]`
> **HONORIA:** You took the Chair, darling, and then you took your father's chair, and then you took his
> face. *(beat)* I married that face. I didn't like it on him either.
- All endings close:
> **HONORIA:** Sunday. Dinner. Your friends' camp. I've written to the cook.
> **CASH:** You wrote to Dee?
> **HONORIA:** We've met. A long time ago. She won't remember. *(She clearly hopes Dee won't.)*

### 5. The other hellos (free, short, any order)
Each gang member at camp has a two-line hello that shows where they are a year on. Variants by ending.
These are also where later missions are seeded (marker appears after each).
- **DEE** *(at the pot)*: "Sit. Eat. It's a different stew." **CASH:** "Is it?" **DEE:** "No. I've got a
  letter from your mother. *(beat, darkly)* She's coming to dinner." *(seeds `ep_sunday_dinner`)*
- **HOB** *(at the horse line, with a nervous Biscuit)*: "Friend. Your mare's in foal." **CASH:** "What?"
  **HOB:** "Sir Reginald. Last spring. They were very discreet." *(seeds `ep_bloodlines`)*
- **PRATT** *(with a crate of encyclopaedias, A to M, the spines rubbed white)*: "Cash! *Lux et
  veritas, et cetera, et cetera.*" `[HABIT CHECK: refined (correct him: "That's fine, actually. That's
  correct.") / rough (let it go) | 0; the gag is that Pratt is finally right and Cash has to tell him]`
  If refined: **PRATT:** *(stunned)* "...It is?" **CASH:** "It is." **PRATT:** *(sitting down slowly)* "I've
  been working on that one since spring." *(seeds `ep_volumes_n_to_z`)*
- **GOLDIE and NELL** *(arguing over a survey drawing)*: **GOLDIE:** "There's a mountain in the way." **NELL:**
  "Then there's a mountain in the way for about four seconds." *(seeds `ep_one_big_bang`)*
- **RUFUS** *(holding something very carefully)*: "Found a four-leaf clover. Nothing's happened to me in
  nine days, Cash. *Nine.* I'm terrified."
- **HEN** *(as he passes)*: "Rider. North road. Grey braid. Lever rifle. Reading something out loud."
  **CASH:** "Bligh?" **HEN:** "She's counting." *(seeds `ep_due_process`)*
- **DEACON** *(on a chair by the fire, a stick across his knees now)*: "That reminds me of a man I knew."
  **CASH:** "Is it you?" **DEACON:** "Not this time. It's your father. I'll tell you when the Captain's
  ready." *(seeds `ep_under_the_track`)*
- **WICK:** "I knew your father." **CASH:** "I know you did." **WICK:** *(pleased, then confused)* "Did I tell
  you that?"
- **SERGEANT** trots up with a velvet slipper in his mouth. It has *C.P.H. IV* embroidered on it. Cash
  takes it. "Where are you *getting* these?" Sergeant leaves. *(seeds `ep_bloodlines`)*
- `[CHAIRMAN-]`: each hello is cooler. Dee feeds him anyway ("Eat. You're thin as your own promises.").
  Hob will not let him touch Biscuit's foal-heavy belly without asking. Pratt says "Your Grace" and means it
  as an insult. Hen says only: "Rider. Alone."

### 6. The campfire: the last verse
**[CUTSCENE: night at Turnback Hollow. Everyone at the fire. The twins stand. AMOS tunes the fiddle like
he's mad at it. ABSALOM taps his harmonica on his knee.]**
> **AMOS:** Verse eight.
> **ABSALOM:** There was never a verse eight.
> **AMOS:** There is now. We wrote it this year.
> **ABSALOM:** We wrote it this year *accurately*. It took eleven months.
> **AMOS:** Every word's true.
> **ABSALOM:** That's why it took eleven months.

The verse is ending-dependent (sung, fiddle and harmonica, slow, then fast):
- `[CHAIRMAN+]` *He rode in from the east and he went back again, / and he sits in the big chair and robs
  himself when / it's Friday at noon, and he smiles as he pays, / and we take it and spend it on the
  rest of the days.*
- `[CHAIRMAN-]` *(played by Amos alone; Absalom will not play)* *He rode in from the east and he went
  back again, / and he sits in the big chair and he don't know us then.* **ABSALOM:** "That's not
  finished." **AMOS:** "He's not finished."
- `[COUSIN]` *He gave it away to the cousin who'd read / every page of the ledger, and rode on instead, /
  and he still can't wash shirts and he still can't count change, / and he's ours, and he's rich, and
  that's not even strange.*
- `[PEOPLE]` *He sold us a railroad for one dollar flat, / and he brakes it too early and loses his hat,
  / and the horses ride free and the farmers ride too, / and he's the worst brakeman the Territory knew.*
- `[WALKOUT+L]` / `[WALKOUT-L]` *He stood in the hall and he didn't say "here", / and the gavel came
  down and he gave a small cheer, / and his uncle got all of it, all of it, true, / and he rode back to
  us and he's broke, and so are you.*

> **AMOS:** It scans.
> **ABSALOM:** It *scans*. Do you know how hard it is to make the truth scan?

```choice
id: ep_second_thoughts.verse_eight
prompt: "AMOS: Well? It's accurate. Is it right?"
witnesses: [chr_amos, chr_absalom, chr_captain, chr_lettie, chr_pratt]
options:
  - key: a
    label: "It's right."
    tag: kind
    line: "CASH: It's right. Every word."
    reply:
      - "ABSALOM: (to Amos, quietly) He said every word."
      - "AMOS: I heard."
      - "ABSALOM: Write that down. Nobody's ever said that about any of our words."
    effects: {trust: 3, loyalty: {chr_amos: 1, chr_absalom: 1}, flags_set: [amends_twins]}
  - key: b
    label: "Second line doesn't scan."
    tag: refined
    line: "CASH: Second line's got an extra syllable. You want a dactyl there, not an anapest."
    reply:
      - "AMOS: (slowly lowering the fiddle) A what."
      - "PRATT: (thrilled) A DACTYL, Amos. Volume D. I've got it."
      - "ABSALOM: (to Cash) We spent eleven months on that line."
      - "CASH: It shows."
      - "AMOS: (to Absalom) Was that an insult?"
      - "ABSALOM: It was a dactyl."
    effects: {trust: -2, loyalty: {chr_pratt: 1}}
  - key: c
    label: "Add a verse about Biscuit."
    line: "CASH: There's no verse about Biscuit."
    reply:
      - "ABSALOM: There's never been a verse about Biscuit."
      - "CASH: She was there for all of it."
      - "AMOS: (to Absalom) He's right. She was there for all of it."
      - "ABSALOM: Nothing rhymes with Biscuit."
      - "HOB: (from the horse line, without turning) Risk it."
      - "(BISCUIT, at the horse line, lifts her head and snorts. It is a pleased snort.)"
    effects: {loyalty: {chr_hob: 1}, flags_set: [ballad_biscuit_verse]}
```
- `ballad_biscuit_verse` adds a ninth, two-line verse in `ep_last_invitation`.

### 7. Sleep
- `[REST]` at camp (or, `[CHAIRMAN±]`, in the Directors' Car on the siding: the car is the save point;
  the camp is not available to him until `amends_captain` is set).
- **[CUTSCENE: night. DEE passes Cash's bedroll with a lantern. He sleeps on his back, hands folded,
  "laid out for a viewing". She tucks the blanket at the corners, hotel-fashion, as she did on his
  first night back. This time she says something.]**
> **DEE:** *(very quietly)* Still sleep like a rich man. *(beat)* Good. Somebody here should.
- **Mission complete.** The map opens fully. Toast: *The Territory is yours. Some of it legally.*

---

## Fail conditions
None for the mission. The Pip chase can be lost: if Pip escapes, he leaves the bracelet on Cash's
saddle with a note ("You're slow now. Rich makes you slow. — P.") and the bracelet choice plays at camp
with the same options.

## Optional and ambient lines
- **KELL** *(if asked the time)*: "Quarter past. On reflection, twenty past."
- **PELL** *(every few minutes)*: "I have reconsidered! ...I have reconsidered *that*."
- **VASHTI** *(as he passes the Gazette)*: "Any comment, Mr. Calloway? We'll correct it tomorrow."
- **TOWNSFOLK** *(Second Thoughts greet barks)*: "Afternoon. Or not." / "Nice horse. On second thought, very nice horse." / "Welcome. We'll see."
- **ODETTE** *(Chairman endings, following him through town)*: "Sir, the Board would like to know if you're in the office or in a tree." **CASH:** "Tree." **ODETTE:** *(writing)* "Tree."
- **GRANNY SORROW** *(on the road to the hollow, rocking on a cart, a jug in her lap)*: "You're the rich boy. Come see me when you're bored, sugar. I make decisions you regret." *(seeds `ep_the_jug_line`)*

## Cover / honor
Cover retired; effects are Trust and honor.

| Event | Trust | Honor |
|---|---|---|
| Bracelet: return / correct form / split | | +3 / +2 / -3 |
| Who first: Captain / Lettie / Corny / Mother | +3 / +3 / +2 / 0 | |
| Verse eight: right / dactyl / Biscuit | +3 / -2 / 0 | |
| Pratt's Latin (refined, he is right) | 0 | |

## Rewards
- Free roam of the whole map; Second Thoughts hub services (Reconsidered Arms, Gazette, gunsmith, halt).
- Collectible: *Second Thoughts Gazette*, all three corrections of the day's headline.
- Collectible: Honoria's 261 returned letters (one unlocks per in-game week).
- `[CHAIRMAN+]` the Friday Robbery: from now on, every in-game Friday at noon a Hickory Branch train is
  robbed by the gang; ride along and receive a cut. `[PEOPLE]` brakeman minigame on every People's Line ride.

## Notes for builders
- Store `ep_first_*`, `pip_returned_bracelet`, `ballad_biscuit_verse`, and every `amends_*` flag.
- `[CHAIRMAN-]` camp is hostile-neutral: the gang does not draw, but camp services are refused until
  `amends_captain`. Dee's stew is the exception. Dee always feeds him.
- Biscuit is visibly in foal from this mission on (horse agent: gestation state, slower gallop).
