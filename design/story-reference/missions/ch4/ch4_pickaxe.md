# ch4_pickaxe: Salve, Corneli

| Field | Value |
|---|---|
| Chapter | 4 ("The Deep Dark"), outlined mission 1 of 8; mission 2 of 14 in the revised chapter order (see `plot-additions/ch4`) |
| Giver | Ignatius "Scholar" Pratt |
| Start | Frostbite Ridge camp (morning, continuing from the last scene of `ch4_cold_comfort`), then the Hollerhorn Consolidated Mining Co. office, Pickaxe |
| Prerequisites | `ch4_cold_comfort` (originally `ch3_sawmill`; the new chapter opener now sits in front) |
| Unlocks | `ch4_the_grievance` (revised order; in the original 8-mission order this unlocked `ch4_snow_tracks`, `ch4_avalanche_season` and `ch4_dead_latin`) |
| Teaches | **social con minigame** (keep the mark's Suspicion bar down while your partner talks), **Latin Habit Checks** (answering well is the slip; answering badly is the win) |
| Length | 15 to 20 minutes |
| Reason to exist | Opens the chapter's paranoia: the first person from Cash's old life who is not an agent and is under no obligation to be discreet. Starts Pratt's "defrocked professor" theory, which protects Cash for the whole chapter. |
| Best laugh | Penhallow: "The vocative, Cornelius! Even in danger! *Especially* in danger!" |

**Gang on the job:** Pratt (as "Professor I. Pratt, Consulting Geologist"), Cash (as the Professor's
"field assistant and bodyguard"), Corny Webb (as the prospector selling the claim: "Nobody suspects a
dull man, Corny. You are our dullest.").

**Continuity:** `ch4_cold_comfort` establishes Frostbite Ridge camp (the Hollerhorn Reduction Co. No. 3
stamp mill and its watchman, Caleb Quarle) and ends with Pratt pitching this con and the Captain saying
"Take Cash." If the player chose "Who's the engineer?" there (`cash_uneasy_pickaxe`), Cash's first line on
seeing the company office is the alternate one in Objective 1.

## Locations
- **Pickaxe:** a mining camp town of 420 built straight up a mountainside, stacked on itself: every
  building stands on the roof of the one below. Town-line sign: **PICKAXE. "Down's the only direction we
  know."**
- **The Hollerhorn Consolidated Mining Co. office:** a two-storey clapboard building on the main street
  with a maroon-and-gilt sign: *Hollerhorn Consolidated Mining Co., a Harrowgate Transcontinental
  concern.* Ground floor: a long counter, clerks, a stove, a queue of miners and claim-sellers. Upper
  floor: the Superintendent's office and the Engineer's office, connected by a gallery overlooking the
  counter.

---

## Opening: Mount Pratt

**[Frostbite Ridge, morning, a few minutes after `ch4_cold_comfort` ends. Hard blue sky. PRATT sits on an
ore bin by the stamps with a folded newspaper, the Pickaxe weekly, and an air of conspiracy. CORNY sits
beside him, eyes closed. CASH comes over with a cup of Dee's coffee, held, he notices too late, like
porcelain.]**

> **PRATT:** Cash. A word. Several words. A *paragraph*.
> **CASH:** Go on.
> **PRATT:** *(tapping the paper)* The company buys claims. Any claim with a good assay. And their engineer signs off on the assay before the Superintendent pays. One signature. One man.
> **CASH:** So we bribe him.
> **PRATT:** We *dazzle* him. With science. I have written an assay report for a claim that does not exist on a mountain I have named myself. *(he produces it; it has a wax seal and a drawing of a mountain with a face)* Mount Pratt.
> **CASH:** You named it after yourself.
> **PRATT:** Who else was going to? It's a fake mountain, Cash. Nobody else was *there*.

```choice
id: ch4_pickaxe.mount_pratt
prompt: "PRATT: Mount Pratt. Who else was going to name it? Nobody else was there."
witnesses: [chr_pratt, chr_corny]
options:
  - key: a
    label: "\"I'm in.\""
    tag: rough
    line: "CASH: I'm in. What do I do?"
    reply:
      - "PRATT: Stand behind me. Look large. Say nothing. You're a field assistant. Field assistants don't talk; they carry rocks and despair."
      - "CASH: I can do despair."
      - "PRATT: I know. It's why I asked for you."
    effects: {cover: 1}
  - key: b
    label: "Read the report."
    tag: refined
    line: "(CASH takes the report and reads it properly, all four pages, lips moving slightly at the Latin.)"
    reply:
      - "CASH: 'Aurum copiosus maximus est.'"
      - "PRATT: 'Gold, plentiful, very much, is.' Strong opening."
      - "CASH: (a long, pained beat) ...Strong."
      - "PRATT: You winced. Why did you wince?"
      - "CASH: Cold. Wind's in my teeth."
    effects: {cover: -2}
  - key: c
    label: "\"Why is Corny coming?\""
    line: "CASH: Why's Corny coming?"
    reply:
      - "PRATT: Corny is our prospector. The man who found the gold. Nobody suspects a dull man."
      - "CORNY: (eyes closed) Thank you."
      - "PRATT: He's perfect. Look at him. He could find the Mother Lode and yawn."
      - "CORNY: (yawning) Certainly."
    effects: {}
```

---

## Objectives

### 1. Ride into Pickaxe
- Ride down from Frostbite Ridge with Pratt and Corny (1.2 km, switchbacks, snow). Ambient on the ride:
  > **PRATT:** Remember your character, Cash. You are Bodkin. Field assistant. Born in a ditch. Raised by a different ditch.
  > **CASH:** Bodkin.
  > **PRATT:** Bodkin has never seen a book. Bodkin thinks Latin is a type of cheese.
  > **CORNY:** *(mildly)* And I am Mr. Webb, a prospector, who has found gold and is not excited about it.
  > **PRATT:** Can you do "not excited"?
  > **CORNY:** *(flatly)* It's my natural register.
- At the town-line sign, Pratt reads the motto aloud ("Down's the only direction we know") and nods as
  if it were scripture.
- At the company office door, Cash looks up at the sign (*a Harrowgate Transcontinental concern*). If
  `cash_uneasy_pickaxe` (from `ch4_cold_comfort`): **CASH:** *(quietly)* "...Pratt. What's the engineer's name?" **PRATT:** "Doctor something. Does it matter?" **CASH:** "Depends on the something." Otherwise: **CASH:** *(looking at the crest)* "Flying train." **PRATT:** "Vulgar, isn't it?" **CASH:** *(with feeling)* "You've no idea."

### 2. The company office
**[INTERIOR. The ground floor of the company office: stove, counter, a queue of miners stamping snow off
their boots. A small, fierce clerk, HEPZIBAH LUNT, stamps every document twice. On the gallery above,
two doors: SUPERINTENDENT and ENGINEER.]**

> **HEPZIBAH:** *(stamping)* Name. Business. Altitude.
> **PRATT:** Altitude?
> **HEPZIBAH:** Of the claim. The board likes an altitude. Nobody knows why. The board approved it.
> **PRATT:** Professor Ignatius Pratt, consulting geologist. The Mount Pratt claim. Altitude... *(with confidence)* ...high.
> **HEPZIBAH:** *(stamping)* "High." *(stamping again)* The Engineer will see you. The Engineer sees everyone. The Engineer sees *through* everyone. Up the stairs.

- Climb to the gallery. The **con minigame** UI appears: a **Suspicion** bar over the Engineer, and
  three of Pratt's prepared "dazzles" (Big Words, Rock Samples, Confidence). Cash's role: when the mark
  gets suspicious, the player picks a support action (hand over a sample, nod gravely, loom).

### 3. "Salve, Corneli!"
**[The ENGINEER's office: maps, core samples, a blackboard of calculations, a bust of a Roman with a hat
hung on it. DR. ALDOUS PENHALLOW, seventy, thin, white-whiskered, in a frayed academic gown over a
miner's coat, looks up from his desk. He sees PRATT. He sees CORNY. Then he sees CASH. He rises slowly.
His face lights up like a schoolroom at dawn.]**

> **PENHALLOW:** *(across the room, ringing, delighted)* **Salve, Corneli!**

**[Below, in the queue, several miners turn. HEPZIBAH stamps something, startled. PRATT freezes, mid-bow.
CORNY, by instinct, turns his head. So does CASH.]**

> **PENHALLOW:** *(beaming)* Quid agis? *(beat; patiently)* That's "how are you". You know that. You conjugated it at six.

```choice
id: ch4_pickaxe.salve
prompt: "PENHALLOW: Salve, Corneli! Quid agis? (Pratt is staring at you. So is Corny.)"
witnesses: [chr_pratt, chr_corny]
timer_s: 6
default: d
options:
  - key: a
    label: "Answer in perfect Latin."
    tag: refined
    line: "CASH: (automatically, warmly) Bene, magister, gratias. Et tu?"
    reply:
      - "PENHALLOW: (clasping his hands, nearly weeping) The vocative! He remembered the vocative! Eleven years and he remembered the vocative!"
      - "PRATT: (very slowly turning to look at Cash) ...Bodkin?"
      - "CASH: (clearing his throat; roughest voice) Somethin' I heard. Fella in a ditch said it."
      - "PRATT: (narrowing his eyes) A very well-read ditch."
    effects: {cover: -5, flags_set: [penhallow_answered_latin]}
  - key: b
    label: "Answer in Pratt's Latin."
    tag: rough
    line: "CASH: (with enormous effort) Salve... vamoose."
    reply:
      - "PENHALLOW: (as though shot) 'Vamoose'? VAMOOSE? That's not even— that's Spanish, Cornelius, that's barely Spanish—"
      - "PRATT: (glowing; leaning to Cash) Bodkin. You've been listening to me."
      - "CASH: (staring straight ahead) Every word."
      - "PENHALLOW: (sitting down heavily, a hand on the Roman bust for support) I taught you the ablative absolute on your seventh birthday. You had a cake shaped like Caesar."
    effects: {cover: 2, loyalty: {chr_pratt: 1}, flags_set: [penhallow_answered_vamoose]}
  - key: c
    label: "\"He means Corny.\""
    tag: blame
    line: "CASH: (stepping aside, gesturing) He means him. Cornelius. Corny. Say hello, Corny."
    reply:
      - "CORNY: (without missing a beat, flat as a plank) Salve."
      - "PENHALLOW: (peering at Corny over his spectacles; a long, long pause) ...Your accent's improved, Cornelius. Your face has got worse."
      - "CORNY: Certainly."
      - "PRATT: (suspicious, to Corny) You know Latin?"
      - "CORNY: One word. I keep it for emergencies."
    effects: {cover: 5, flags_set: [penhallow_corny_decoy]}
  - key: d
    label: "[Say nothing.]"
    line: "(CASH says nothing. He looks at the bust. The bust looks back.)"
    reply:
      - "PENHALLOW: Silentium! Of course. Discretion. I understand completely. (he winks, enormously, at everyone in the room)"
      - "PRATT: (whispering) Why is he winking at you?"
      - "CASH: (whispering) He's old. It's a twitch."
      - "PENHALLOW: (stage whisper, audible to the street) I'll call you Bodkin, if you like! Very good! Very... *Bodkin*!"
    effects: {cover: -2}
```

### 4. The con (social minigame with Latin Habit Checks)
Pratt now runs his dazzle. Penhallow is not dazzled; he is *marking*. He reads the assay report with a red
pencil, making small, happy noises of pain. Three rounds. In each, Pratt says something, Penhallow
replies in Latin aimed at Cash, and a Habit Check fires. The **refined** action (Cash answers properly)
lowers Penhallow's Suspicion (he is so pleased he forgets to doubt) but costs Cover in front of Pratt. The
**rough** action (Cash answers badly, or not at all) raises Suspicion but protects Cover. Pratt's
dazzles can also lower Suspicion, poorly.

**Round 1: the Latin.**
> **PRATT:** As you'll see, Doctor, the ore body is *aurum copiosus maximus est*.
> **PENHALLOW:** *(red pencil moving)* Copios*um*, Professor. Neuter. Gold is neuter. *(to Cash, conversationally)* Quid dicis, Corneli? Aurum: masculinum an neutrum?

- `[HABIT CHECK: refined ("Neutrum, magister.") / rough ("...It's a rock.") | -5, witness chr_pratt]`
> If refined: **PENHALLOW:** *(radiant)* Neutrum! *(Suspicion -30.)* **PRATT:** *(to Cash, out of the side of his mouth)* How do *you* know gold's neuter? **CASH:** Never had any. Can't tell what it is.
> If rough: **PENHALLOW:** *(wounded)* A rock. A ROCK. *(Suspicion +15.)* **PRATT:** *(approving)* Good. Stay ignorant. It's very convincing.

**Round 2: the samples.**
> **PRATT:** *(producing a rock painted gold)* A sample from the Mount Pratt seam.
> **PENHALLOW:** *(holding it up to the window; gold paint flakes onto his blotter)* Mirabile dictu. *(dryly, to Cash)* Translate, Corneli.

- `[HABIT CHECK: refined ("'Wonderful to relate.' He's being sarcastic.") / rough ("Means 'nice rock'.") | -5, witness chr_pratt]`
> If refined: **PENHALLOW:** He's right, I am. *(Suspicion -20, because he is enjoying himself.)* **PRATT:** *(hissing)* Whose side are you *on*, Bodkin?
> If rough: **PENHALLOW:** "Nice rock." *(he lays the rock down very gently, as on a grave)* **PRATT:** *(proudly)* He's from a ditch.

**Round 3: the signature.**
> **PRATT:** All we require, Doctor, is your signature. Then we leave you to your... *(gesturing at the bust)* ...friend.
> **PENHALLOW:** *(dipping a pen; not writing)* Corneli. Before I sign, conjugate "to lie". Present indicative.

**[A silence. PRATT doesn't know what "conjugate" means. CORNY has his eyes closed. CASH knows exactly what
it means and exactly what Penhallow is asking.]**

- `[HABIT CHECK: refined ("Mentior, mentiris, mentitur...") / rough ("I don't lie, Doctor.") | -5, witness chr_pratt]`
> If refined: **CASH:** *(quietly, automatically)* Mentior. Mentiris. Mentitur. **PENHALLOW:** *(softly)* "I lie. You lie. He lies." *(he looks at the three of them)* Yes. All three of you. *(He signs.)*
> If rough: **CASH:** I don't lie, Doctor. **PENHALLOW:** *(holding his gaze; dry)* Mentiris. *("You lie.")* *(He signs anyway.)*

- **Result:** Penhallow always signs (the scene is about Cover, not about failing the con). If Suspicion
  ended above 70, he signs with an added line in Latin that the Superintendent can't read: *"Hoc est
  mendacium; sed puer meus est."* ("This is a lie; but he is my boy.") Builders: show it in the
  collectible version of the report.
- **[Penhallow signs with a flourish, then, unable to help himself, corrects every page of the report in
  red, gives it a mark at the bottom ("B minus; see me"), and hands it back.]**
  > **PENHALLOW:** Superintendent's office. Next door. He won't read it. He reads lists of things the board has approved, and you are about to be one.
  > **PRATT:** *(gathering it, triumphant, to Cash)* B minus. B MINUS, Bodkin. I've never been graded.

### 5. The Superintendent
**[The Superintendent's office: maroon wallpaper, a fur-collared greatcoat on a stand, a silver-topped
cane, framed company memoranda on every wall, each signed "T.H.", and a portrait of Thaddeus Harrowgate,
very slightly crooked. SUPERINTENDENT AURELIAN LYLE-RANSOME, fifty, sits behind a desk with nothing on it
but a blotter and a list headed APPROVED BY THE BOARD. He looks up as they come in the way a man looks up
at a smell.]**

> **LYLE-RANSOME:** Has the engineer signed?
> **PRATT:** He has, sir. With enthusiasm. In red.
> **LYLE-RANSOME:** *(not looking at the report, or at them; looking at his list)* Then the board approves. The Acting Chairman is consolidating, gentlemen. We buy every rich claim in the Hollerhorns, close the small ones, and the miners come to work for us. *(he taps a framed memorandum)* "Fewer owners, more ownership." The board approved that personally.

- `[HABIT CHECK: refined (straighten the crooked portrait of Thaddeus, as he would at home) / rough (leave it crooked) | -2, witness chr_pratt]`
> If refined: **LYLE-RANSOME:** *(noticing, for the first time, that there is a person in the room)* ...Thank you. Nobody straightens the Acting Chairman. *(beat; frowning faintly at Cash's jaw, then losing interest)* **PRATT:** *(a murmur)* Bodkin, why are you *tidying* the enemy?

> **LYLE-RANSOME:** *(signing a company draft without reading anything)* Eight hundred dollars for the Mount Pratt claim. Payable at the company's bank. *(handing it toward Corny without looking)* Congratulations, Mr. Webb. You must be thrilled.
> **CORNY:** *(flatly)* I am beside myself.

- **Builders:** Lyle-Ransome never really looks at Cash here. That is what lets his half-recognition in
  `ch4_the_grievance` ("Have we met?") land as a callback instead of a contradiction.

### 6. Penhallow's word
**[On the gallery, leaving. PENHALLOW stands in his doorway with a cup of tea, waiting for them. PRATT and
CORNY go down the stairs. PENHALLOW puts a hand, lightly, on CASH's sleeve.]**

> **PENHALLOW:** *(low)* You ran away the night before your first board meeting. I heard. Everybody heard. I was so *proud*.
> **CASH:** You can't tell anyone.
> **PENHALLOW:** Whom would I tell? Lyle-Ransome? He thinks the ablative is a medical condition. *(beat)* Come and see me, Cornelius. Alone. There's the small matter of my wages.
> **CASH:** Your wages.
> **PENHALLOW:** *(sipping tea, mild)* Eleven years. We'll discuss it. In Latin, I think. Nobody here eavesdrops in Latin.

**[Down below, PRATT looks up at the gallery and sees the two of them, heads together. He narrows his
eyes.]**

### 7. Ride back: Pratt's theory
> **PRATT:** *(riding, after a long silence)* "Corneli." He called you *Corneli*.
> **CASH:** He called Corny that.
> **PRATT:** He was looking at you. He *taught* you. He marked my report like he'd marked a thousand. And you flinched every time he did it. *(He reins in. Snow falls between them.)* Cash. I have it.

**[A long pause. CASH's hand drifts toward nothing in particular.]**

> **PRATT:** *(triumphant, hushed)* You're a *defrocked professor*.
> **CASH:** ...
> **PRATT:** Disgraced. Thrown out of some college for teaching the wrong Romans. You went west to forget the ablative. *(He puts a hand over his heart.)* Your secret is safe with me, Professor.
> **CORNY:** *(very mildly, riding on)* It does explain a great deal. Certainly.

```choice
id: ch4_pickaxe.professor
prompt: "PRATT: You're a defrocked professor. Your secret is safe with me."
witnesses: [chr_pratt, chr_corny]
options:
  - key: a
    label: "\"...You got me.\""
    tag: half_truth
    line: "CASH: (looking at the mountains, a prestige-western stare) ...I taught, once. Didn't take."
    reply:
      - "PRATT: (enormously moved) I knew it. I KNEW it. Was it a scandal? Don't tell me. It was a scandal. Someone's wife. Someone's Greek."
      - "CASH: It was Greek."
      - "PRATT: (whispering) The worst kind."
    effects: {cover: 5, flags_set: [pratt_professor_theory]}
  - key: b
    label: "\"I'm not a professor.\""
    line: "CASH: I'm not a professor, Pratt."
    reply:
      - "PRATT: That's exactly what a defrocked professor would say. They're not allowed to say it. It's in the frocking."
      - "CASH: That's not how frocking works."
      - "PRATT: (thrilled) And how would YOU know how frocking works?"
    effects: {cover: 5, flags_set: [pratt_professor_theory]}
  - key: c
    label: "\"Teach you, if you like.\""
    tag: kind
    line: "CASH: Your Latin's not bad, Pratt. It's brave. I could help. If you wanted."
    reply:
      - "PRATT: (a long, unguarded moment; then, gruffly) ...I've read the encyclopaedia. Most of it. I don't need help."
      - "PRATT: (ten metres later, not looking at him) What's the ablative?"
      - "CASH: Tomorrow. By the fire. Bring the C volume."
    effects: {cover: 3, loyalty: {chr_pratt: 2}, flags_set: [pratt_professor_theory, pratt_lessons_offered]}
```

**[Frostbite Ridge, night. PRATT, at the fire, makes a show of saying a Latin phrase at CASH as he
passes, watching for a reaction. VIRGIL, at the weigh-scale ledger, enters $800 and looks up as CASH
walks by. He writes something in the margin he does not show anyone.]**

> **VIRGIL:** Eight hundred dollars, less camp, less ammunition, less the paint on that rock. We're four dollars short.
> **GANG:** Of WHAT, Virgil?

**Mission complete.**

---

## Fail conditions
| Trigger | Result |
|---|---|
| Player draws a weapon in the company office | Hepzibah stamps the air in front of him: "No firearms in the office. It's on the form." Penhallow: "Put it away, Cornelius, you'll frighten the bust." Mission resets to Objective 4 (no fail screen). |
| Player leaves Pickaxe during Objectives 2 to 6 | Pratt: "Bodkin! Bodkin, the CON!" Mission pauses; return to resume. |
| Suspicion bar maxes out | Not a fail. Penhallow signs anyway (see Objective 4); only the collectible line changes. |

## Optional and ambient lines
- **HEPZIBAH LUNT** (if spoken to after): "Name. Business. Altitude." / "I've stamped this twice. I'll stamp it a third time for luck. That's a fee." / "The Engineer's never had a visitor before. He bought biscuits. He's been staring at them."
- **MINERS IN THE QUEUE:**
  - "Company bought my claim last week. Now I work it for wages. On my own claim. Fewer owners, more ownership."
  - "Did that old man just shout at you in Roman?"
  - "Company says the Glory Hole's the deepest mine in the Territory. Company says a lot of things a kilometre down."
- **PENHALLOW** (if Cash returns to his office before `ch4_dead_latin`): "Discipulus meus! My student! Sit. Don't sit there, that's the Roman's chair." / "Have you been reading? Don't lie. Mentiris. I can always tell."
- **PRATT** (at camp, afterwards, testing): "Cash. *Tempus fugit.*" `[HABIT CHECK: refined ("It does.") / rough ("Bless you.") | -2, witness chr_pratt]`
- **CORNY** (private, if Cash speaks to him at the lookout): "He's a good teacher, sir. You can tell. He's furious with all of us."
- **CAMP BARK, LETTIE:** "Pratt says you were a professor. I said you can't spell 'professor'. He said that's what they want you to think."

## Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Mount Pratt: in / read report / ask about engineer | +1 / -2 / 0 | |
| Salve: perfect Latin / "Salve, vamoose" / blame Corny / silence | -5 / +2 / +5 / -2 | |
| Con Habit Checks (3), each refined | -5 each | |
| Straighten Thaddeus's portrait (refined) | -2 | |
| Professor theory: half-truth / denial / offer lessons | +5 / +5 / +3 | |

## Rewards
- $800 company draft to the camp ledger (cashed by Virgil off-screen; he notes the bank teller's surprise
  that Mr. Webb "looked so calm about it").
- Collectible: **Mount Pratt Assay Report, corrected** (B minus; see me). If Suspicion > 70, it carries
  Penhallow's hidden Latin line.
- Flag `pratt_professor_theory` (whichever option): Pratt's "defrocked professor" decoy is live. Systems:
  while it's set, the first Latin-related slip in each Ch4 mission costs -2 less (Pratt explains it away
  to the gang himself: "Leave him be. He's had a *scandal*.").
- Penhallow's office becomes a visitable location in Pickaxe.

## Notes for builders
- Penhallow speaks only correct classical Latin. Pratt never does. Keep them that way in every bark.
- The con minigame is a reusable social template: Suspicion bar, partner's dazzles, and Cash's
  support actions. The Habit Checks here are the inverse of normal: being good at Latin helps the con and
  hurts Cover.
- Continuity with the Chapter 4 additions: company name **Hollerhorn Consolidated Mining Co.**, Superintendent
  **Aurelian Lyle-Ransome**, camp at the **Hollerhorn Reduction Co. No. 3** mill (all from
  `plot-additions/ch4`). Twelve percent of the company's stock is held in trust for Cornelius IV; nobody
  here knows it but Cash.
- World: Pickaxe's motto on `data/world/world.json` is "Strike It Modest."; story canon (`jokes.md`
  joke_motto_04) is "Down's the only direction we know." This script uses the story motto; the world
  agent should pick one (suggest the world sign carries both: the official motto painted, the jokes.md
  one chalked underneath).
- The company office is not yet in world data: suggest Pickaxe's main street, next to the assay office.

---

## New named characters in this mission
| id | Name | Role | Region / location | Voice note | First appears |
|---|---|---|---|---|---|
| `chr_hepzibah` | Hepzibah Lunt | chief clerk, Hollerhorn Consolidated Mining Co. | Pickaxe, company office | small, fierce, stamps everything twice; asks everyone's altitude | `ch4_pickaxe` |
