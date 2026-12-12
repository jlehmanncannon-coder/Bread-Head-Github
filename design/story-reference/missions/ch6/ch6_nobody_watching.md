# ch6_nobody_watching: Nobody Watching

| Field | Value |
|---|---|
| Chapter | 6, mission 4 of 14 (new; slots after `ch6_tea_with_wren`) |
| Giver | none. The storm. (Triggered the first night after `ch6_tea_with_wren`, when Cash sleeps at Crawdad Landing.) |
| Start | Cash's rented hammock under the bait shop, Crawdad Landing, 11 p.m. |
| Prerequisites | `ch6_tea_with_wren` |
| Unlocks | `ch6_a_rolling_boil` (next morning). Sets the letters flags read by `ch7_mother`. |
| Teaches / showcases | storm boating (wind, current, rising water, debris, capsizing), rope throws, rescue loading (skiff capacity and trim), night navigation by lightning, a solo straight scene |
| Length | 20 to 25 minutes |
| Reason to exist | The bible's question for this chapter is "without the gang, who is Cash?" This is the answer with nobody watching: he spends one night doing the most useful thing he has ever done, alone, for strangers, and no one in the gang sees it. Then he reads his mother's letters. It is the chapter's quiet straight beat before the Lettie climax, and it lets one gang member, Dee, see it without being seen. |
| Best laugh | Grady Rowntree, six, in the skiff: "Are you rich?" Cash: "...Yes." Grady: "You don't look it." Cash: "Thank you." |

**Starting state:** Corny is away (aboard Wren's houseboat, the *Punctual*, "filing two years of reports, sir; I'm on
March of '91; I wrote a great deal about birds"). Biscuit is stabled on high ground at the livery.
Cash has skiff three, rented from Sump's Skiffs (`ch6_crawdad_landing`), a pole, a paddle, a coil of rope and
a lantern.

---

## Locations
- **Crawdad Landing, Highside:** Our Lady of Reasonable Expectations (the church on the tallest stilts in the Landing, with a plank ramp up to its door), the livery, Thwaite's tollbooth. Dry
  until 3 a.m.
- **Crawdad Landing, Lowside:** forty stilt houses on the flats along the Mudcat, joined by plank
  walks. By midnight the walks are under water. By 2 a.m. the water is at the window sills.
- **The Mudcat:** in flood. Current in the main channel rises from 1 m/s to 3 m/s over the mission.

---

## Part 1: The bell

**[Rain like a dropped tray of nails. Cash in his hammock under the bait shop, awake, holding a
cheap pocket watch, looking at it without reading it. Thunder. Then a bell: the church bell, rung
fast and badly, by someone who has never rung a bell.]**

**[Cash walks out into the rain. Highside is full of lanterns: people hauling sacks up the ramp
into the church. FORTUNATUS LAMARRE, mayor of Crawdad Landing, sixty, a retired gator wrestler with one
glove, is shouting a list.]**

> **LAMARRE:** —Hebb's, Rowntree's, the post office, the Gannet sisters, they're out. Everybody else is up. All the men with boats are upriver at the lumber raft, and they ain't coming back tonight, not in this.
> **CASH:** I have a boat.
> **LAMARRE:** *(turning, rain pouring off his hat)* You're the crawfish fella. The forty-cent fella.
> **CASH:** Yes.
> **LAMARRE:** You ever been out in a flood?
> **CASH:** No.
> **LAMARRE:** You ever been in a boat before Tuesday?
> **CASH:** *(beat)* A gondola. Once. There was a man singing.
> **LAMARRE:** *(after a long look)* Well. Nobody's singing tonight. Hebb's first. He's oldest and he's stubbornest. Go.

### 1. Launch into the Lowside
- **Storm boating, taught by doing.** Prompts appear once each and never again:
  - `Wind pushes the skiff. Pole on the windward side to hold your line.`
  - `Current is strongest in open channels. Stay between houses where the water is slower.`
  - `Lightning shows you the way. Count the gap to the thunder.`
- **Visibility:** near-black between flashes. Lightning every 6 to 14 s lights the whole Lowside for
  0.4 s. Cash's lantern lights 6 m. Players learn to move in the dark and re-orient on each flash.
- **Debris:** floating crates, a henhouse, a piano (no one knows whose). Collisions push the skiff;
  heavy hits ship water. **Bailing** (`[BAIL]`) is a hold input that stops you poling.
- **Capsizing:** the skiff tips if trim exceeds 20 degrees or water inside passes 60%. If capsized,
  Cash swims (stamina drain in current); right the skiff with `[HEAVE]` from the downstream side.
  Passengers in the water grab the hull; nobody drowns in this mission, but a capsize scatters
  passengers and costs time.
- **Rising water** is the timer. Each rescue site has a water line that climbs; the HUD shows none.
  The houses tell you: water at the steps, at the door, at the sill, at the eaves.

---

## Part 2: Four houses

The four sites can be done in any order. Lamarre told you Hebb's first; players who obey get a small
bonus (Hebb's water is lowest when you arrive). Skiff capacity: Cash plus 3 adults or equivalent.
Drop-off: the foot of the church ramp. Each round trip is 200 to 400 m through the flats.

### 2a. Old Thibault Hebb
**[A stilt house with a porch. THIBAULT HEBB, eighty-four, in a rocking chair on the porch, with water
at the third step and a shotgun across his knees. He is rocking.]**

> **OLD HEBB:** Turn around, son. I been through eleven of these.
> **CASH:** The water's at your steps.
> **OLD HEBB:** It's at my steps every spring. Goes up, comes down. I stay put. That's the arrangement.
> **CASH:** The mayor says it's the worst since '68.
> **OLD HEBB:** Fortunatus Lamarre says that every year. He said it about his wedding.

```choice
id: ch6_nobody_watching.old_hebb
prompt: "HEBB: Turn around, son. I been through eleven of these."
witnesses: []
options:
  - key: a
    label: "Ask him nicely."
    tag: refined
    line: "CASH: (removing his hat in the rain, with a small bow) Mr. Hebb. I would consider it a very great personal kindness if you would allow me to row you to the church. I'm new at this. I'd like one thing tonight to go right."
    reply:
      - "HEBB: (stops rocking) Nobody's asked me for anything in twenty years."
      - "HEBB: (standing, slowly, handing Cash the shotgun) Well. Since you asked like a bishop."
    effects: {honor: 2, flags_set: [hebb_asked]}
  - key: b
    label: "Carry him."
    tag: rough
    line: "(CASH climbs the porch, lifts Thibault Hebb, chair and all, and lowers him into the skiff.)"
    reply:
      - "HEBB: (rocking in the skiff, outraged) This is kidnap!"
      - "CASH: It's a rescue."
      - "HEBB: It's a rescue when I'm asked! Otherwise it's KIDNAP! (beat) ...Mind the chair, it was my wife's."
    effects: {flags_set: [hebb_carried]}
  - key: c
    label: "Offer to buy the house."
    tag: half_truth
    line: "CASH: I'll buy the house, Mr. Hebb. Right now. Whatever you want for it. Then it's my house, and I'm telling you to leave it."
    reply:
      - "HEBB: (squinting) With what? You got forty cents. Whole Landing knows you got forty cents."
      - "CASH: (beat) ...I have prospects."
      - "HEBB: Son, everybody in this swamp has prospects. Prospects is what floats. (He gets in the skiff anyway, because the water is now at the fourth step.)"
    effects: {flags_set: [hebb_offered_money]}
```
- If carried, the chair (and Hebb in it) shifts the skiff's trim by 6 degrees for the whole trip.

### 2b. The Rowntree roof
**[A house with water at the eaves. ELKANAH ROWNTREE, thirty, and his three children on the roof ridge
under an oilcloth. The middle child is holding a cat. The cat is holding on.]**
- **Rope throw:** the skiff can't come alongside (the current here is 2 m/s). Anchor upstream on a
  piling (`[TIE OFF]`), then throw the rope (`[THROW]`, arc preview, physics rope) to the roof. Elkanah
  ties it to the chimney. The children come down the rope one at a time, hand over hand, while Cash
  holds the skiff steady against the pull (a balance input: too much and the skiff swings into the
  current).

> **ELKANAH:** Kids first! Mae, you first, then Grady, then the baby, then the cat!
> **CASH:** What about you?
> **ELKANAH:** I'm after the cat. Cat's been here longer.

**[In the skiff, GRADY ROWNTREE, six, soaked, stares at Cash in the lantern light.]**

> **GRADY:** Are you rich?
> **CASH:** *(beat)* ...Yes.
> **GRADY:** You don't look it.
> **CASH:** *(sincerely)* Thank you.
> **GRADY:** Why are you in a boat?
> **CASH:** That's a very good question. Nobody's asked it so simply.

### 2c. The post office
**[The post office stands on taller stilts than most; the water is at the door. Lantern light inside.
MISS THEODOSIA ARLOW TIDEAST is in the sorting room, waist-deep, lifting mail sacks onto the highest shelf.]**

> **MISS ARLOW TIDEAST:** I'm not leaving the mail.
> **CASH:** Miss Arbogast.
> **MISS ARLOW TIDEAST:** It's a federal trust, young man. Somebody wrote every one of these. Somebody's waiting on every one.

- **Objective:** carry the mail sacks to the skiff (four sacks, 15 kg each) through waist-deep water
  in the sorting room, then load Miss Arbogast. Five loads is the skiff's limit with her aboard; trim the
  load or ship water. A fifth item, a small tied bundle on the top shelf, is marked in her neat hand:
  *HOLD: MASTER CORNELIUS (14)*.
- If `claimed_letters` (from `ch6_crossing_fee`): she hands him the bundle without a word.
- Otherwise:

> **MISS ARLOW TIDEAST:** *(holding the bundle out of the water)* The fourteen. I'll put them in your boat, since you're the boat.
> **CASH:** You could leave them.
> **MISS ARLOW TIDEAST:** I could. *(She doesn't.)*

### 2d. The Gannet sisters and the mule
The Gannet sisters, ninety-ish and eighty-ish (the younger silent, paddling), have already left by themselves in a washtub and are
paddling it competently toward the church with a soup ladle. They wave as you pass.

> **ELDER GANNET SISTER:** We're fine, dear! Go get the mule!

The mule, **Bishop**, is tied to a porch post with water at his chest. **Cut him loose** (`[CUT]`
from the skiff, close alongside; Bishop panics and kicks the skiff, +water). He swims for the
mound on his own. (A mule is not a passenger. Cash says so. Bishop disagrees and tries to board
once; if he boards, the skiff capsizes. Players who let him board learn this.)

---

## Part 3: The last house

**[3 a.m. On the last return trip, lightning shows a figure in the water: a man clinging to a floating
door in the main channel, being carried past the Lowside toward the open river. He is wearing a grey
coat.]**

### 3. The man on the door
- An Ironside man, washed off a patrol skiff upriver. He's being carried at 3 m/s toward the main
  channel. Catching him means entering the fast current (high capsize risk) and a rope throw at a
  moving target.
- The game does not prompt this as an objective. It says only: `A man is in the water.` Players can
  ignore him; the mission continues either way.

**If he is rescued:** he lies in the bottom of the skiff, coughing, and stares at Cash's face in the
lightning.

> **IRONSIDE MAN:** You're him. Off the poster. The— *(cough)* —the heir. They told us shoot on sight.
> **CASH:** *(poling)* Then you'd better sit still. I've only got the one oar.
> **IRONSIDE MAN:** *(after a long time)* Why'd you pull me out?
> **CASH:** You were in the water.

- On the church steps he walks off into the dark without a word. (Flag `rescued_ironside_man`: in
  `ch6_stiltwater`, one Ironside rifleman on the first boat lowers his rifle, says "Not him," and
  rows away. No one in the gang knows why.)
- Honor +5. No Trust change: nobody saw.

---

## Part 4: The church

**[Dawn, grey and soft. The rain has stopped. Our Lady of Reasonable Expectations is full of wet people,
blankets, a pot of coffee, Bishop the mule in the aisle, SISTER VERITY going pew to pew with a coffee pot. In the back pew, under a shawl, a broad woman with her face turned to the wall, who has been sitting there since the first boat came in: DEE. Cash doesn't see her. The camera does, once, and moves on. Cash stands in the doorway, soaked to the
bone, sleeves torn, hands raw from the rope. LAMARRE comes over with two coffees.]**

> **LAMARRE:** Everybody's up. Everybody. *(handing him a cup)* I've been mayor nineteen years and I never had a night where everybody was up.

[HABIT CHECK: refined / rough | trust 0] *hold the tin cup like porcelain, little finger out* / *wrap
both raw hands round it like a man who's been in the water all night.*
- **Refined:** Lamarre looks at the little finger. He decides not to mention it. Then he does: "Never seen
  a man pull a village out of the Mudcat and then drink his coffee like a duchess." *(beat)* "It's
  good to see both."
- **Rough:** Lamarre nods at the hands. "Rope'll do that." He says nothing else about it, which, from
  Lamarre, is a compliment.

> **LAMARRE:** Folks want to know your name. Proper name. For the church book.

```choice
id: ch6_nobody_watching.name
prompt: "LAMARRE: Folks want to know your name. Proper name. For the church book."
witnesses: []
options:
  - key: a
    label: "Blame Corny."
    tag: blame
    line: "CASH: Webb. Cornelius Webb. He's away on business."
    reply:
      - "LAMARRE: (writing slowly) Cornelius... Webb. Hero of the flood."
      - "CASH: He'll be very surprised."
      - "LAMARRE: Folks'll want to thank him."
      - "CASH: He'll be very, very surprised."
    effects: {honor: 0, flags_set: [flood_credit_corny]}
  - key: b
    label: "Nobody. Just the boat."
    tag: deflect
    line: "CASH: Write 'the boat'. It's the boat's book now."
    reply:
      - "LAMARRE: (writing it) 'The Boat.' (beat) Hebb's going to want to thank the boat."
      - "CASH: The boat would like that."
    effects: {honor: 2, flags_set: [flood_credit_boat]}
  - key: c
    label: "The real one."
    tag: half_truth
    line: "CASH: Cornelius Phineas Harrowgate. The fourth. (beat) It's the first time I've said it out loud in six years without someone making me."
    reply:
      - "LAMARRE: (pen stopped above the page) Harrowgate. Like the railroad."
      - "CASH: Like the railroad."
      - "LAMARRE: (writing it, carefully, in full) Railroad's flooded us out four times running and never once sent a boat. (He closes the book.) Well. Now it has."
    effects: {honor: 3, flags_set: [flood_credit_true_name]}
```

- `flood_credit_corny`: Corny, later in the chapter, is given a pie by Hebb and a hymn by the
  Gannet sisters and a cat by the Rowntrees. Corny: "Sir. I have been given a cat." Cash: "You
  earned it." Corny: "I was asleep on a houseboat, sir." Cash: "Vigilantly."
- `flood_credit_true_name`: the *Terminus Clarion* runs a back-page item three days later ("HEIR
  ROWS BOAT; FAMILY 'UNAWARE HE COULD'"). Plunkett pursuit in the bayou gains one extra Tuttle team
  until the end of the chapter. Mabel's theme card for it: *Tonight's Capture: High Water Heroics.*

---

## Part 5: The letters (played straight)

**[The church loft. Cash alone, a blanket round his shoulders, the bundle of fourteen letters in his
lap, tied with Miss Arbogast's string. Below, people are asleep in the pews. Bishop the mule is asleep
standing up. No music for the first ten seconds. Then a single fiddle, far away, not the Ballad.]**

### 4. Read the letters
- The player opens letters one at a time (`[READ]`); each one is shown as a handwritten page with
  Honoria's voice reading it. The player may stop at any time. There is no prompt to continue and
  no objective text on screen. The mission ends when the player closes the bundle.
- The fourteen letters are weeks 213 to 226. Six are written in full here; the other eight are short
  (one line each) and are listed for the collectibles team in the notes.

> **HONORIA** *(V.O.)*: *Cornelius. Week 213. The house is very large this week. I had Grisewood count the rooms. Ninety-six. I knew that. I wanted someone to say a number out loud.*

> **HONORIA** *(V.O.)*: *Cornelius. Week 216. Your uncle says "rationalise" at breakfast. I have started taking breakfast in the stables. The horses do not rationalise.*

> **HONORIA** *(V.O.)*: *Cornelius. Week 219. The newspaper says you robbed a bank. The bank says you were robbing yourself. I have read both accounts four times. Neither of them says whether you were hurt.*

> **HONORIA** *(V.O.)*: *Cornelius. Week 221. I am told everybody knows now. Good. It was heavy. I am sorry I never once offered to carry any of it. I was so busy being proud that you could.*

> **HONORIA** *(V.O.)*: *Cornelius. Week 224. I went riding alone today without telling anyone. I went very fast. Grisewood had to sit down. I recommend it.*

> **HONORIA** *(V.O.)*: *Cornelius. Week 226. Stand up straight. Or don't. I find I mind less than I used to. Eat.*

**[After the last letter Cash sits for a while. He takes the pencil stub from his pocket and a blank
mail form from the floor. For the first time in six years, he writes back.]**

```choice
id: ch6_nobody_watching.reply
prompt: "(A blank mail form. A pencil stub. Six years.)"
witnesses: []
options:
  - key: a
    label: "Alive. Eating."
    tag: rough
    line: "(CASH writes: 'Mother. Alive. Eating. C.' He looks at it for a long time. He doesn't add anything.)"
    reply:
      - "(He folds it and leaves it on Miss Arbogast's sorting tray with five honest cents on top.)"
    effects: {flags_set: [wrote_mother, wrote_mother_short]}
  - key: b
    label: "Tell her about tonight."
    tag: kind
    line: "(CASH writes: 'Mother. Tonight I got a whole village out of a flood in a crawfish boat. Nobody knows. I wanted somebody to. I was very bad at it at first and then I wasn't. C.')"
    reply:
      - "(He reads it over. He crosses out 'I wanted somebody to.' Then he writes it again, underneath, smaller.)"
    effects: {honor: 2, flags_set: [wrote_mother, wrote_mother_flood]}
  - key: c
    label: "Ask her a question."
    tag: half_truth
    line: "(CASH writes: 'Mother. Someone asked me tonight why I was in a boat. I didn't know the answer. When you went riding alone, fast, did you know why? C.')"
    reply:
      - "(He leaves it on the tray. Under it he leaves all his honest cents, every one.)"
    effects: {honor: 1, flags_set: [wrote_mother, wrote_mother_question]}
  - key: d
    label: "Don't write."
    line: "(CASH holds the pencil over the page until the light changes. Then he puts the pencil away and the letters inside his coat, against his chest.)"
    reply:
      - "(Below, Bishop the mule shifts his weight in the aisle. Nobody else moves.)"
    effects: {}
```

### 5. The bowl
**[Full dawn. Cash comes down the loft ladder with the letters inside his coat. The church is waking.
The back pew is empty now. On it, where someone sat all night, is a bowl wrapped in a clean cloth and
tied with string, exactly as Dee wrapped the bowl she gave him the night he was exiled. It's still
warm.]**

**[Cash stands looking at it. He unwraps it. Stew. He looks at the church door, which is swinging
slightly, and the empty ramp beyond it, and the flat silver water where a pirogue is just
disappearing between the cypress. He doesn't call out. He sits in the back pew and eats it, all of
it, with the spoon held exactly right, and nobody is there to see that either.]**

**[Outside, in the pirogue, poling toward Stiltwater with her back to the Landing, DEE says one line to
the swamp:]**

> **DEE:** All night. In a boat. *(beat)* Different stew.

**[Title card, white on black: "NOBODY WATCHING."]**

**Mission complete.**

---

## Fail conditions
| Trigger | Result |
|---|---|
| Cash drowns (stamina zero in the water) | Fail: "The Mudcat keeps what it takes." Restart at the last drop-off. |
| A civilian passenger is lost (in the water for more than 45 s after a capsize) | Fail: "Not everybody got up." Restart at the last drop-off. (Generous timer; this should almost never trigger for a player who is trying.) |
| Water reaches the eaves at Hebb's or the post office before rescue | Not a fail. Lamarre's boat crew arrives at dawn and gets them; Lamarre's line changes to "Nearly everybody was up." (Honor -2 for that site.) |
| Bishop boards the skiff | Capsize; not a fail. |

## Optional and ambient lines
- **LAMARRE** (on the church steps, each drop-off): "That's Hebb! Hebb's up!" / "Rowntree's up! And the cat! Cat's up!" / "The MAIL'S up?"
- **OLD HEBB** (in the church, to anyone): "He asked me like a bishop." *(or, if carried)* "Kidnapped. In my wife's chair. I'll be writing to somebody."
- **MISS ARLOW TIDEAST** (sorting wet mail on a pew at dawn): "Somebody wrote every one of these."
- **ELKANAH ROWNTREE:** "My boy says you're rich. He says you told him." / CASH: "I did." / ELKANAH: "Well. Rich fella in a crawfish skiff in a flood. Must be the strangest kind of rich there is."
- **The Gannet sisters**, singing a hymn as they paddle the washtub, interrupting it to shout directions ("LEFT, dear! The piano's on your LEFT!").
- **Cash, alone in the skiff** (barks, rare, triggered by long silences): *(to the dark)* "Posture." / "Pole on the windward side. Pole on the windward side." / *(after a capsize, surfacing)* "Merde." / *(in Latin, quietly)* "Fluctuat nec mergitur." *(Nobody is there to correct or be corrected. That's the point.)*

## Trust / honor
| Event | Trust | Honor |
|---|---|---|
| Hebb: ask / carry / buy | | +2 / 0 / 0 |
| Rescue the Ironside man | | +5 |
| Church book: Corny / the boat / true name | | 0 / +2 / +3 |
| Letter: short / flood / question / none | | 0 / +2 / +1 / 0 |
| Dee witnesses the night (scripted, always) | +3 (applied at mission end; Dee's per-member loyalty +2) | |

(This is deliberate: the mission's Trust gain comes only from Dee's unseen witness, and it's fixed.
What the player did when nobody was watching is scored as honor. What it earned with the gang is
scored as Trust, and it is the same no matter which name went in the church book.)

## Rewards
- The fourteen letters (collectibles; `letters_ch6_213` to `letters_ch6_226`).
- Hebb's gift (if `hebb_asked`): his late wife's rocking chair is delivered to Cash's camp spot in
  Chapter 7 with a note: "For the bishop." Camp furniture item.
- Rowntree's cat follows Cash to camp from Chapter 7 if the player rescued the Rowntrees first
  (cosmetic; the cat ignores Sergeant).
- Skiff upgrade: Lamarre gives Cash a proper bateau with a bow lantern mount ("Least the Landing can do.
  It's the least. It's genuinely the least, it leaks a bit.").

## Notes for builders
- **Storm boat model:** buoyant hull with four float points; wind as a gusting force vector
  (direction drifts 15 degrees per minute); current from the flood field (fast in channels, slow
  between stilts). Trim from passenger positions; water inside the hull adds mass at the lowest
  point. These are the same boat systems as `ch6_crawdad_landing`, stressed hard.
- **Lightning lighting** is a gameplay signal: keep the full-scene flash at least 0.4 s; thunder delay
  tracks distance so the player can learn to read it.
- **The ending is not a cutscene you can skip into.** The letters are interactive and unhurried. Do
  not show the mission-complete banner until after the title card.
- Remaining eight short letters (weeks 214, 215, 217, 218, 220, 222, 223, 225), one line each for the
  collectibles team:
  - 214: *Grisewood has started laying out your riding things facing south. He doesn't know why. I didn't ask.*
  - 215: *The Board met. Mr. Ogilvy slept through it. I envied him. That is a first.*
  - 217: *A woman from the agency came to tea. She was very polite. I hid the good biscuits.*
  - 218: *Winifred came to dinner and talked about timetables for two hours. I have never liked her more.*
  - 220: *Your nanny has come home from the west. She will not discuss it. She has taken up the piano, aggressively.*
  - 222: *I drove the trap myself today. The groom had to sit down.*
  - 223: *Your father's desk is still full of memoranda. Several are to you. I have not read them. I may.*
  - 225: *Mr. Wren writes that you are "well, wet, and working". I have framed it.*
- Flags read later: `wrote_mother_*` (`ch7_mother`: the existing script has Cash answer "None" when asked
  if he wrote; if `wrote_mother` is set, that line should become "One." with Honoria: "I know. I have
  it in my glove." See plot-additions);
  `rescued_ironside_man` (`ch6_stiltwater`); `flood_credit_*` (ambient Landing lines through Ch6;
  `flood_credit_true_name` adds a Tuttle team).
- Dee must be visible to the player in the church at least twice (the Part 4 pan, and one drop-off where she
  helps an old woman up the ramp with her face hidden) but never named on screen or noticed by Cash
  until the bowl. Do not give the player control during the pirogue shot. (Hen's watching beat belongs
  to `ch6_bligh`; do not double it here.)

## New named characters (first appear here)

| id | Name | Role | Region / location | Voice note | First appears |
|---|---|---|---|---|---|
| `chr_fortunatus` | Fortunatus Lamarre | mayor of Crawdad Landing, retired gator wrestler, one glove | Mudcat Bayou / Crawdad Landing | shouting lists in the rain; says every flood is the worst since '68 | `ch6_nobody_watching` |
| `chr_thibault` | Thibault Hebb ("Old Hebb") | eighty-four, refuses to leave in floods | Mudcat Bayou / Crawdad Landing Lowside | rocking, stubborn, delighted to be asked "like a bishop" | `ch6_nobody_watching` |
| `chr_elkanah` | Elkanah Rowntree | father of three, roof in the flood | Mudcat Bayou / Crawdad Landing Lowside | practical, puts the cat before himself | `ch6_nobody_watching` |
| `chr_grady` | Grady Rowntree | Elkanah's son, six | Mudcat Bayou / Crawdad Landing | asks the simplest question in the game ("Are you rich?") | `ch6_nobody_watching` |
