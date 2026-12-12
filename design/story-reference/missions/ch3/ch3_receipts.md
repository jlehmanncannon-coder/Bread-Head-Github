# ch3_receipts: Receipts

| Field | Value |
|---|---|
| Chapter | 3, mission 13 of 15 (expanded order) |
| Giver | the Captain |
| Start | Sawdust Hollow, the afternoon after the Comet (continues from `ch3_gilded_comet`) |
| Prerequisites | `ch3_gilded_comet` |
| Unlocks | `ch3_hollow_logs` (expanded order; in the original order, `ch3_sawmill`) |
| Teaches | the **ledger UI** in full (shares, deductions, signing for your cut); camp as a place where consequences land |
| Length | 15 to 20 minutes |
| Reason to exist | The chapter's straight beat (the Captain and the deed), Virgil's suspicion begins, and the agency proves it was inside the safe before the gang was. The best day the Grim Particulars have ever had, and the first day it starts to cost. |
| Best laugh | **VIRGIL:** "Initials, Cash? Since when do you have *three*?" **CASH:** "...Cash Pays Half." **VIRGIL:** "You've never paid half of anything." |

---

## Part 1: The count

**[Afternoon. Sawdust Hollow. The sacks from the Comet are piled on a tarpaulin in front of the
cookhouse, gold coin spilled out of one like grain. The gang stands round it in a loose ring, not quite
touching it, the way you'd stand round a sleeping animal. VIRGIL sits behind his ledger crate with
stacks of coins in tens, his pencil moving, his lips moving, in a state very close to bliss.]**

> **GOLDIE:** I've never seen that much of anything that wasn't dynamite.
> **RUFUS:** *(arriving late, a bandage on one hand)* Got bit by a squirrel while you were gone. *(seeing the gold)* Oh. Oh, that's lucky.
> **HOB:** *(to Mrs. Doyle, who has wandered over)* Don't eat it, friend. It's not oats. It's better than oats. It *buys* oats.
> **PIP:** *(kneeling at the edge of the tarpaulin; to Cash)* Is that a lot? Cash, is that a lot of money?
> **CASH:** *(looking at it)* It's quite a lot.
> **PIP:** How much is quite a lot?
> **CASH:** *(honestly)* I've never been very good at knowing.

**[VIRGIL lays down his pencil. Taps his stacks into line. Clears his throat. The gang turns.]**

> **VIRGIL:** Eight thousand, four hundred and fifty dollars. *(beat)* We're three hundred and thirty-eight dollars short.
> **EVERYONE:** *Of WHAT, Virgil?*
> **VIRGIL:** *(looking at his figures; a flicker of something; then he rubs out a line very fast)* ...Four. Four dollars. We're four dollars short. I carried a figure.
> **CAPTAIN:** You carried three hundred dollars?
> **VIRGIL:** *(not looking up)* It's a heavy figure.

*(Note for builders: $338 is exactly 4% of $8,450. Nobody comments. Players who do the sum will feel
very clever in Chapter 5.)*

---

## Part 2: The deed (straight beat)

### 1. The portfolio
**[Evening. The fire. The gang drifts to supper. THE CAPTAIN sits alone on a log at the far side of the
fire with the maroon leather portfolio open on her knees, reading deeds by firelight, one at a time,
laying each one face down on the log beside her when she's done. Her hat is off. CASH stands by the
horse line with a brush in his hand and doesn't use it.]**

- Prompt: `Go to the Captain.` (Optional to approach; if the player leaves camp, the scene waits.)

**[As CASH comes into the firelight she has stopped reading. One deed is in her hands. She doesn't look up.
CLOSE: the deed. A printed form, filled in by a clerk.]**

**[INSERT: "...the parcel known as THORNE'S CROSSING, Big Lonesome, comprising 160 acres, the house,
barn, well, and all appurtenances, improvements and easements thereon, inclusive of one (1) private
burial plot, said plot to be relocated at the discretion of the Company. Foreclosed for the
Harrowgate Savings & Trust. Signed: T. Harrowgate, Vice-Chairman." Beneath it, a printed line: "APPROVED
BY THE CHAIRMAN: ____________". The line is empty.]**

> **CAPTAIN:** *(quietly, not to him)* "At the discretion of the Company."

**[A long silence. The fire. Somewhere behind them, Dee's ladle on the pot. The twins are not playing.]**

> **CAPTAIN:** They never moved him. They said they would. A man came out with a paper and said it was all arranged, there'd be a new plot by the church in Adequate with a stone. I went to look, the spring after. There's no stone. *(beat)* They laid the track straight over. Jacob's under the eleven-ten to Grand Terminus. Every day at eleven-ten.

```choice
id: ch3_receipts.the_deed
prompt: "(The Captain holds the deed to Thorne's Crossing. She hasn't looked at you.)"
witnesses: [chr_captain]
options:
  - key: a
    label: "Sit with her. Say nothing."
    tag: kind
    line: "(CASH sits on the log beside her. Not close. Just there. He doesn't say anything at all.)"
    reply:
      - "(A long time. The fire burns down a little.)"
      - "CAPTAIN: (finally, still looking at the deed) You're a good man to sit with, Cash. You don't fill things up."
      - "(She folds the deed in half, then in half again, and puts it inside her coat, against her chest. Not in the portfolio.)"
    effects: {loyalty: {chr_captain: 3}, flags_set: [captain_sat_with]}
  - key: b
    label: "\"The Chairman never signed it.\""
    tag: half_truth
    line: "CASH: (quietly; pointing, not touching) Look. That line. 'Approved by the Chairman.' He never signed it."
    reply:
      - "CAPTAIN: (looking at the empty line for a long moment) ...What does that mean?"
      - "CASH: (carefully) It means somebody did it without asking him. Or asked him and he said no."
      - "CAPTAIN: (a breath; not quite a laugh) It doesn't matter, Cash. Jacob's still under the eleven-ten."
      - "CASH: No. (beat) It doesn't."
      - "CAPTAIN: (folding the deed into her coat; then, glancing at him, the faintest frown) How'd you know to look at that line?"
      - "CASH: (looking at the fire) It's the only one that's empty."
    effects: {cover: -2, loyalty: {chr_captain: 1}, flags_set: [chairman_never_signed]}
  - key: c
    label: "\"We'll get it back.\""
    line: "CASH: We'll get it back, Captain. The farm. All of it."
    reply:
      - "CAPTAIN: (turning, finally, to look at him; something in her face he hasn't seen before; then it closes) Don't promise me things, Cash. Everybody who ever promised me anything worked for them."
      - "(She folds the deed and puts it inside her coat. She doesn't say anything else. He goes back to the horse line. Behind him she sits a long time.)"
    effects: {loyalty: {chr_captain: -1}, flags_set: [promised_the_farm]}
```

- **This scene has no joke.** No ambient barks fire during it; camp idles hush (the twins stop, Rufus
  stops talking, Sergeant lies down). Music: one fiddle, very low, if anything.
- `chairman_never_signed` is a small seed that pays off in Chapter 7 (`ch7_mother`): Honoria confirms
  Cornelius III refused to approve Phase One. Writers of Ch7: optional, but it's there for you.
- `promised_the_farm` is read in the People's Line ending (the Captain: "You promised me once. I told you
  not to. *(beat)* Thank you for not listening.").

---

## Part 3: Signing for it

### 2. The ledger
**[Later. Lanterns. VIRGIL's crate, with the ledger open on it, and a line of gang members waiting to
sign for their shares. Each signs; Virgil counts their coins onto the crate, lets them look at the coins
for exactly two seconds, and sweeps them back into the strongbox. The ledger UI appears for the player: a
page of names, figures, deductions.]**

> **RUFUS:** *(watching his coins go back in the box)* Where's it going?
> **VIRGIL:** You're paid on paper. You'll be paid in coin when we're out of the Whisperpines. Ironside can't read *your* pockets, but they can read *mine*.
> **RUFUS:** *(beaming)* Paid on paper! Lucky me. Paper doesn't get bit.

- **Ledger UI tutorial** (systems: shares are computed from role and participation; deductions for camp,
  ammunition, horse feed, damages).
  - Cash's line reads: *Share: $420. Less camp: $40. Less ammunition: $26. Less one umbrella (found on
    person, origin unknown): $3. Less roof damage, Comet (Lettie's complaint): $0.50. Less that hat:
    $6. **Due: $344.50.***
  > **VIRGIL:** Less the hat.
  > **CASH:** It's the same hat.
  > **VIRGIL:** It's depreciating.
- **Watch the line:** Lettie signs with an X, very fast, and pockets the pencil (the player who has seen
  her handwriting in Chapter 2 side content may notice). Goldie signs a little drawing of an explosion.
  Rufus signs and the pen snaps. Hob signs "HOB" in enormous letters and then adds, for his horse,
  "TURNIP AUGUSTINE (HIS MARK)".
- **Cash signs.** Prompt: `[SIGN]`. The pen moves on its own (cutscene control, 1 s): a beautiful copperplate
  hand writes **C. P. H.** with a small flourish under the H. Cash stares at it. Then scratches it out, hard,
  and writes **CASH** beside it in deliberately terrible capitals.

**[VIRGIL looks at the scratched-out initials for a long, long moment. He turns the ledger slightly
toward the lantern.]**

> **VIRGIL:** Initials, Cash? *(beat)* Since when do you have *three*?

```choice
id: ch3_receipts.initials
prompt: "VIRGIL: Initials, Cash? Since when do you have three?"
witnesses: [chr_virgil, chr_pratt, chr_lettie, chr_goldie]
timer_s: 6
default: c
options:
  - key: a
    label: "\"Cash Pays Half.\""
    tag: blame
    line: "CASH: (deadpan) Cash Pays Half."
    reply:
      - "VIRGIL: You've never paid half of anything."
      - "CASH: It's aspirational."
      - "GOLDIE: (delighted) HA! 'Cash Pays Half'! I'm going to start signing 'Goldie Blows Things'!"
      - "VIRGIL: (writing it in the margin, very small, without a smile) Aspirational."
    effects: {cover: 2, flags_set: [virgil_suspects]}
  - key: b
    label: "\"Cash, Plain and Honest.\""
    tag: half_truth
    line: "CASH: Cash. Plain. Honest. (beat) C. P. H."
    reply:
      - "LETTIE: (from the fire, without looking up) That's two adjectives and a noun, Cash. You don't sign adjectives."
      - "CASH: I do now."
      - "VIRGIL: (looking at him over his spectacles) Plain."
      - "CASH: Plain."
      - "VIRGIL: (making a small mark beside the name) We'll see."
    effects: {cover: -2, flags_set: [virgil_suspects]}
  - key: c
    label: "\"It's how scholars sign.\""
    tag: blame
    line: "CASH: Pratt's encyclopaedia. 'C' volume. 'Correspondence, how to sign'. All the scholars use three letters."
    reply:
      - "PRATT: (rising from his bedroll, wounded) The C volume says no such— (he stops; he cannot admit there is anything in A to M he doesn't know) ...It does say that. Page four hundred. It's a well-known scholarly practice."
      - "VIRGIL: (to Pratt) What do the letters stand for, Scholar?"
      - "PRATT: (grandly) 'Cash. Pro. Homine.' Cash, for the man. Latin."
      - "(CASH opens his mouth to correct the Latin and shuts it so hard his teeth click.)"
      - "VIRGIL: (to the ledger) Pro homine."
    effects: {cover: 5, loyalty: {chr_pratt: -1}, flags_set: [virgil_suspects]}
```

- Every option sets `virgil_suspects` (per plot): the base slip is **-5**, applied by the signing itself; the
  choice deltas above are on top. Virgil's per-member suspicion jumps regardless of the answer.
- **Virgil, after Cash leaves the crate** (overheard if the player lingers within 5 m; optional): *(to
  himself, tracing the scratched-out letters with the end of his pencil)* "C... P... H." *(He turns back
  through the ledger, years of it, as if looking for a sum that doesn't add up.)*

### 3. Your share

```choice
id: ch3_receipts.share
prompt: "VIRGIL: Three hundred and forty-four dollars and fifty cents. Don't spend it on hats."
witnesses: [chr_virgil, chr_pip, chr_captain]
options:
  - key: a
    label: "Take it."
    tag: rough
    line: "CASH: (holding out his hat, upside down) Obliged. In here."
    reply:
      - "VIRGIL: It's on paper, Cash. You can't put paper money in a hat."
      - "CASH: Then put the paper in."
      - "VIRGIL: (tearing a receipt off his pad and dropping it into the hat) A purse. A pocket. A bank. (beat) You don't know where money goes, do you."
      - "CASH: (putting the hat on, receipt and all) It goes with me."
    effects: {money_usd: 344}
  - key: b
    label: "Half to Deacon's doctor."
    tag: kind
    line: "CASH: Half of it to Deacon's sawbones. He's still not paid up from Splinter."
    reply:
      - "DEACON: (from his cot) Son, that's your money."
      - "CASH: It's half my money. Cash pays half."
      - "VIRGIL: (writing) He's paying half. Note the date. It's never happened before."
    effects: {money_usd: 172, honor: 3, loyalty: {chr_deacon: 2}}
  - key: c
    label: "Put it in the People's Line."
    line: "CASH: Put it toward the railroad. The Captain's one."
    reply:
      - "CAPTAIN: (looking up from across the fire, startled) That's three hundred dollars, Cash."
      - "CASH: Is it?"
      - "CAPTAIN: (quietly) You never know what anything costs."
      - "CASH: (not quite looking at her) I know what that costs."
      - "VIRGIL: (writing a new column heading, very slowly) 'People's... Line... Fund.' (beat) That's not a column I've got."
      - "CAPTAIN: It is now."
    effects: {money_usd: 0, cover: -2, honor: 2, loyalty: {chr_captain: 2}, flags_set: [peoples_line_fund_started]}
```

---

## Part 4: The bottom of the sack

### 4. The invitation
**[GOLDIE, by the fire, turns the last H.T. sack inside out to shake out the dust. Something flat and
cream-coloured flutters out and lands, face up, on the tarpaulin in the full light of the fire. An
engraved card, with an open-eye crest. Every head nearby is turned toward Goldie's laughter at something
Rufus said. Only CASH and CORNY see it land.]**

The card reads:

> *The Plunkett National Detective Agency presents its compliments to the gentleman who opened this safe,*
> *and begs to observe that the gold was on the left, the deeds were on the right, and this card was*
> *placed underneath everything, so that you would find it last, when you were happiest.*
> *You are cordially invited. You were, in fact, expected.*

If `telegram_regrets` (from `ch3_corny_on_watch`), the back of the card is engraved in a different hand:
*"Regrets not accepted. C.P."*

**[CASH moves. CORNY is closer. What happens depends on the tone Cash set with him on watch.]**

- **`corny_tone_friend`:** Corny, passing with a plate of stew, drops a napkin on the card, picks up both
  in one movement, and keeps walking. He doesn't look at Cash. At the fire he sits down, tucks the napkin
  into his collar and eats, the card inside it against his chest. (Decoy, Cover **+10**; no one saw.)
  > **CORNY:** *(to Dee, mildly)* Lovely stew, Dee. Different.
  > **DEE:** *(suspicious)* It is different. How'd you know?
- **`corny_tone_conspirator`:** Corny gets there first, picks up the card, reads it, and, before Cash can
  stop him, **eats it**. Slowly. Chewing. Holding eye contact with Cash. (Decoy, Cover **+10**.)
  > **PIP:** *(appearing)* Corny, are you eating *paper*?
  > **CORNY:** *(swallowing)* Certainly. Roughage. Dee says I don't get enough.
  > **DEE:** *(from the pot)* I never said that.
  > **CORNY:** You meant it.
- **`corny_tone_frightened`:** Corny picks it up and pockets it, but he's too careful, too slow, and
  **Virgil** sees him do it from the ledger crate. (Decoy still lands: Cover **+10**. But flag
  `virgil_watches_corny`: in Chapter 5 Virgil's suspicion covers *both* men, and his sale to Thaddeus
  includes "the sleepy one's up to something too".)

*(If, through some systems edge case, Corny is not In the Know: the card is picked up by Goldie, who
reads it aloud, delighted, to the whole camp. Cover -10. Rescue line: CASH: "They send them to every
outlaw. It's advertising.")*

### 5. Verse three
**[The fire. The twins tune up. The gang is full and loud and rich. AMOS stands on his log.]**

> **AMOS:** Verse three.
> **ABSALOM:** Of the Ballad of Cash Calloway.
> **AMOS:** As reported by eyewitnesses.
> **ABSALOM:** One eyewitness. *(pointing at Pratt, who waves his crozier, which he has kept)*

**[They sing. (`joke_ballad_03`.)]**

> **AMOS & ABSALOM:** *(singing)* He rode on the Comet, he fought on the roof, / he turned a man's portrait to face to the wall, for some reason, we don't know why, it doesn't rhyme.
> **ABSALOM:** It rhymes with nothing because it's TRUE.
> **PRATT:** *(if `portrait_shot`)* He shot it. I distinctly told you he *shot* it.
> **AMOS:** "Shot" doesn't scan.
> **PRATT:** It's one syllable!
> **ABSALOM:** It's the *wrong* syllable.
> **LETTIE:** *(to Cash, low, across the fire)* Why'd you turn a man's portrait round, Cash?
> **CASH:** *(watching the fire)* Didn't like the way he was looking at me.
> **LETTIE:** *(a beat; then she laughs, short)* Fair. *(she marks her hat band)* Sixty-eight to sixty. Don't say it was the fog.
> **CASH:** It was the fog.
> **LETTIE:** There's no fog *now*.

### 6. Night
**[Late. Everyone asleep except the lookout on the Spar (CORNY, asleep) and the CAPTAIN, who sits by the
embers with her hand flat against her coat where the deed is. CASH lies on his back on his bedroll,
hands folded on his chest like a man laid out for a viewing, eyes open.]**

- `[HABIT CHECK: refined (stay on his back, hands folded) / rough (roll on his side) | -2, witness chr_dee, who is awake, scrubbing a pot, and sees]`
  If refined: **DEE** *(to herself, very quietly)*: "Like a duke in a box." *(She doesn't say it to anyone
  else. She never will.)*
- Fade.

**Mission complete.**

---

## Fail conditions
None.

## Optional and ambient lines
- **RUFUS** (examining a gold coin): "There's a man's face on this. He looks lucky. *(beat)* He's dead,
  isn't he. They put dead people on money." **CASH:** "Usually." **RUFUS:** "That's lucky for *them*."
- **HOB** (at the horse line, to Biscuit; only if `portrait_shot` or the portrait was frozen on, so Pratt saw it): "You were on that train, weren't you, friend. In the picture.
  Pratt told me. *(he strokes her nose)* You were a *very* pretty filly." *(Cover tiny slip -2 only if
  Cash is within earshot and doesn't interrupt: `[HABIT CHECK: refined (say nothing) / rough ("Lots of gold
  horses, Hob.")]`.)*
- **GOLDIE** (to Cash): "That safe was a Harrowgate Number Nine. I've always wanted to meet one. Do you
  think they make a Number Ten?" **CASH:** *(automatically)* "Not until spring." **GOLDIE:** "...How do you
  *know* that?" (-2.)
- **PIP** (eating stew with his elbows tucked in perfectly): "Cash, if you robbed your own train would it
  still be robbing?" **CASH:** "Eat your stew." **PIP:** "That's not an answer." **CASH:** "It's the only
  one there is."
- **WICK** (to nobody): "Robbed the Comet once myself. Eighteen fifty-nine. She was a different Comet. I
  was a different Wick."

## Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Deed: sit / chairman never signed / promise | 0 / -2 / 0 | |
| C.P.H. (base slip, always) | -5 | |
| Initials: Cash Pays Half / Plain and Honest / scholars | +2 / -2 / +5 | |
| Share: take / Deacon's doctor / People's Line | 0 / 0 / -2 | 0 / +3 / +2 |
| Invitation pocketed or eaten by Corny (decoy) | +10 | |
| Invitation found by gang (edge case) | -10 | |
| Sleeping like a duke (Habit Check refined) | -2 | |

## Rewards
- Cash's share ($0 to $344), credited to his purse when the chapter ends (Virgil holds all coin until the
  gang is out of the Whisperpines; the whole camp purse, **$8,050** after shares-on-paper, Virgil's
  "carried figure" and pocket money, travels in `ch3_hollow_logs`).
- The Consolidation portfolio stays with the Captain (story item; needed in Chapter 5).
- Ballad verse 3 (collectible song sheet).
- Flags: `virgil_suspects` (always), `chairman_never_signed` (optional), `peoples_line_fund_started`
  (optional; the ledger gains a "People's Line Fund" column that the player can pay into from now on;
  systems may gate small ending touches on its total).
- Collectible: the engraved card (only if Corny eats it, the collectible is "half an engraved card,
  slightly chewed").

## Notes for builders
- **Ledger UI:** the page should feel like a real ledger: ruled columns, Virgil's tiny hand, the
  deductions in red. Cash's own line updates as Virgil speaks the deductions.
- **The deed scene:** lock the camera close, no HUD, no prompts after the first. Let the silence run.
  Minimum 6 s of silence before any choice appears.
- **The $338:** do not highlight it. No tooltip, no achievement. Chapter 5's reveal can point back to it.
- **The signature animation:** Cash's hand writes copperplate in 1 s (fast, fluid), then scratches it
  out in 0.5 s (jagged), then writes CASH in 2 s (laborious, awful). Three different speeds tell the story.
