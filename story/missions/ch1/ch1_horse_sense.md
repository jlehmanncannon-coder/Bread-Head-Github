# ch1_horse_sense: Horse Sense

| Field | Value |
|---|---|
| Chapter | 1, mission 5 of 10 |
| Giver | Hob Gallagher |
| Start | Hob's horse line, Coyote Elbow camp |
| Prerequisites | `ch1_where_have_you_been` |
| Unlocks | with `ch1_bottles_and_manners`: `ch1_wages_of_sin`. Side chain `side_tallgrass_relocators` if Orville is let go. |
| Teaches | horse care (brush, feed, pat/calm), horse bond, saddlebags, mounted chase, shooting from the saddle, herding, honor choice |
| Length | 15 to 20 minutes |
| Reason to exist | Makes Biscuit a character, introduces Hob as the horse mentor, plants breeding for Chapter 2, and gives the player a first real fight with stakes they understand (our horses). |
| Best laugh | Orville: "We ain't rustlers. We're horse relocators." |

---

## Part 1: The horse line

**[Morning. HOB is brushing his mustang, TURNIP, a scruffy dun who looks at everyone with suspicion.
Biscuit is hitched beside him. Hob speaks to the horses before he speaks to Cash.]**

> **HOB:** Morning, friends. *(to Turnip)* Turnip Augustine, this is Cash, you know Cash. *(to Biscuit)* Morning, ma'am. *(finally, to Cash)* She's sulking.
> **CASH:** She's always sulking.
> **HOB:** She's sulking *at you*. Three days. Horses count. Brush her. She'll tell you if you're wrong.

### 1. Brush Biscuit
- Prompt: `[BRUSH]`. Dirt falls (horse cleanliness rises); **Shine** rises (bible: a clean Biscuit is a tiny Cover
  risk at camp). This is the deliberate tension: care for the horse vs. keep her looking cheap.
- Hob's lines while brushing:
  - "With the grain. With the grain. She's telling you. That's her telling you."
  - "Long strokes. Like you mean it. Like you're painting a fence you like."
- After brushing: **[Biscuit's coat gleams gold in the sun. It is genuinely dazzling. Turnip looks at
  her and then looks away, ashamed.]**
> **HOB:** *(softly, staring)* Lord. Cash. Where did you say she came from?
> **CASH:** Didn't.

### 2. Feed her
- Prompt: `[FEED]` (an apple from Hob). Bond +1.
> **HOB:** Open her mouth. Go on. *(Hob looks at her teeth. He looks for a long time.)* Cash.
> **CASH:** Hob.
> **HOB:** This horse has been to a dentist.
> **CASH:** Horses don't go to dentists.
> **HOB:** No. They don't. *(beat)* A *good* one, too.

```choice
id: ch1_horse_sense.dentist
prompt: "HOB: This horse has been to a dentist. A good one, too."
witnesses: [chr_hob]
options:
  - key: a
    label: "Stole her from a rich man."
    tag: half_truth
    line: "CASH: Stole her off a rich man."
    reply:
      - "HOB: (nodding slowly, relieved) That's fair. That's fair. Rich man deserved it. Look at these molars."
      - "CASH: He deserved it."
    effects: {cover: 5}
  - key: b
    label: "She's a mustang."
    tag: blame
    line: "CASH: She's a mustang. Wild. Found her on a mesa."
    reply:
      - "HOB: (looking at her long gold legs, her tiny ears, her shining neck, then at Cash) A mustang."
      - "CASH: Proud breed."
      - "HOB: (gently, like you'd talk to a child who's told you the moon is a cheese) Alright, friend."
    effects: {cover: -2}
  - key: c
    label: "Ask about Turnip's teeth."
    tag: deflect
    line: "CASH: How are Turnip's teeth?"
    reply:
      - "HOB: (instantly distracted, overjoyed) Oh, TERRIBLE. Look at this. Turnip, show him. Show him."
      - "(Turnip bites Hob.)"
      - "HOB: That's how they are."
    effects: {}
```

### 3. Calm and bond
- Prompt: `[PAT]` / `[CALM]`. Tooltip: *Your bond with your horse improves handling, courage under
  fire, and how far away she'll hear you call.* (Horse agent owns numbers.)
- Hob, quietly, while Cash pats her:
> **HOB:** I'd like to breed her someday. Get a foal with her legs and Turnip's sense.
> **CASH:** Turnip has no sense.
> **HOB:** Turnip has *some* sense. *(Turnip tries to eat Hob's hat.)* He has hat sense.
> **HOB:** I've got a book. Twenty years of pairs. Horses I'd put together if I had the horses. *(He pats his breast pocket.)* Never had the horses.

(Plants breeding for `ch2_the_stud_book`; sets flag `hob_breeding_dream`.)

---

## Part 2: Rustlers

**[HEN appears at the top of the bank, rifle in hand.]**

> **HEN:** Riders. North. Six horses going, none coming. *(beat)* Ours.
> **HOB:** *(dropping the brush)* The far line. The far line, Cash, that's Mrs. Doyle!
> **HEN:** Tallgrass Boys. I can tell by the spurs. They bought new spurs. They're very loud.

### 4. Chase the rustlers
- Prompt: `[MOUNT]`. Hob mounts Turnip. Hen stays (she'll take the high ground; heard as rifle cracks
  occasionally).
- Six gang horses (including **Mrs. Doyle Catherine**, the gang's Shire, who is not hurrying for
  anybody) are being driven north-east by four **Tallgrass Boys** on ponies. The player hears them
  before seeing them: big, jingling, brand-new silver spurs.
- **Mounted gunplay tutorial.** Prompts: `[AIM]` from the saddle, `Shooting from a galloping horse is
  less accurate. Slow down to steady your aim, or use the Gilded Hour.` Targets: the riders. Hits knock riders
  off their ponies ("knocked flat"; they sit in the grass, dazed, and wave sheepishly). **Do not let
  the player shoot the horses**: hits on horses are blocked in this mission (shots go wide, Hob yells
  "NOT THE HORSES!").
- **Hob barks during the chase:**
  - "Easy, friends! Easy! We're coming!"
  - "Mrs. Doyle, slow DOWN. ...She's not slowing down. She's never been this fast. She's having the time of her life."
  - "Don't shoot near the Shire! She's sensitive about noise!"
- **Tallgrass Boys barks (generic):**
  - "It's Cash Calloway! Ride faster!" / "I AM riding faster!"
  - "These spurs are too loud, Orville!" / "They're *intimidating*!"
  - "We'll give 'em back! We'll give 'em back later! Probably!"

### 5. Herd the horses home or follow the leader
- Once all four riders are down, the six horses scatter. Prompt: `Ride close behind loose horses to
  herd them. [WHISTLE] to call them together.` (Horse agent: simple herding; if not built, script
  falls back to "ride up to each horse and press [LEAD]".)
- Hob herds three; the player herds three. Mrs. Doyle stops dead in a patch of clover and will not
  move until Cash dismounts and asks her nicely (`[CALM]` on foot). Hob: "She likes to be asked."
- Then Hen's voice (or a rifle crack into the grass ahead): one rider, the leader, has galloped for
  the hideout with the best horse, Nell's buckskin **Two-Fifty**.
- Objective: **Follow the leader to his hideout.** 1.5 km to **the Soddy**, a sod house half-buried in
  a rise.

### 6. The Soddy
**[CUTSCENE. Cash rides up to the Soddy. Two-Fifty is tethered outside, eating the roof. The door
opens. ORVILLE PUCKETT, 22, gangly, too-big hat, steps out with his hands up and a look of pure
rapture.]**

> **ORVILLE:** You're Cash Calloway.
> **CASH:** That's Nell's horse.
> **ORVILLE:** I'm getting robbed by Cash Calloway. *(calling inside)* Ma! I'm getting robbed by—
> **CASH:** You robbed *us*.
> **ORVILLE:** We ain't rustlers. We're horse relocators.
> **CASH:** Where were you relocating them to?
> **ORVILLE:** *(gesturing at the Soddy)* ...Here.
> **CASH:** Why?
> **ORVILLE:** *(genuinely)* To get your attention, mostly. *(taking off his hat, holding it out)* Can you sign my hat? Sign it with a bullet hole?

**[Hob rides up behind, leading the herd, beaming.]**

> **HOB:** All here. All six. Mrs. Doyle had a lovely time.

```choice
id: ch1_horse_sense.orville
prompt: "ORVILLE: Can you sign my hat? Sign it with a bullet hole?"
witnesses: [chr_hob]
options:
  - key: a
    label: "Shoot the hat."
    tag: kind
    line: "(CASH draws and fires once. Orville's hat spins off his head and lands on the roof, a perfect hole through the crown.)"
    reply:
      - "ORVILLE: (weeping) I'll never wash it."
      - "CASH: You never washed it before."
      - "ORVILLE: I'll never START."
      - "CASH: Stay away from our horses, Orville."
      - "ORVILLE: Yes sir. Can I stay near YOU though? Like, in a general way? Near-ish?"
    effects: {honor: 2, flags_set: [orville_fan], loyalty: {chr_hob: 1}}
  - key: b
    label: "Tie him up for Fitch."
    tag: rough
    line: "CASH: Hob. Rope."
    reply:
      - "ORVILLE: (holding out his wrists eagerly) Will you deliver me personally?"
      - "HOB: (tying a gentle knot) Sheriff Fitch'll pay twenty for him. Says so on the board."
      - "ORVILLE: TWENTY! Ma! I'm worth twenty!"
    effects: {honor: 5, money_usd: 20, flags_set: [orville_jailed]}
  - key: c
    label: "Sign it. With a pen."
    tag: refined
    line: "CASH: (taking out a pencil stub, signing the brim in an elegant copperplate hand) There."
    reply:
      - "ORVILLE: (reading it) 'With compliments.' (looks up, confused) What's a compliments?"
      - "HOB: (reading over his shoulder) That's lovely handwriting, Cash."
      - "CASH: Practised on wanted posters."
      - "HOB: Huh."
    effects: {cover: -5, flags_set: [orville_fan]}
```
- `orville_fan` opens the side chain `side_tallgrass_relocators` (Orville keeps showing up to "help").
- `orville_jailed`: Orville appears in the Adequate jail cell afterward, waving at Cash whenever he
  passes. Fitch: "He keeps asking if you'll visit. Is that an ordinance? I'm checking."

### 7. Ride home
- Herd the six horses back to Coyote Elbow (3 km). Prompt reminders about herding. On arrival, Nell
  runs to Two-Fifty.
> **NELL:** Look at her hocks. LOOK at her hocks. She's been *galloping*. *(to Two-Fifty)* Were you fast? Were you fast without me?
- **The mud beat.** As they hitch the horses, Hob looks at Biscuit, gleaming from the morning's
  brushing, in front of the whole camp.

```choice
id: ch1_horse_sense.mud
prompt: "(Biscuit is gleaming in front of the whole camp. Pratt is walking over.)"
witnesses: [chr_hob, chr_pratt, chr_nell]
timer_s: 5
default: b
options:
  - key: a
    label: "Roll her in the creek mud."
    tag: rough
    line: "(CASH leads Biscuit into the shallows and rubs creek mud down her flanks with both hands. She looks at him with profound betrayal.)"
    reply:
      - "PRATT: (arriving) Why are you painting your horse with the creek?"
      - "CASH: Flies."
      - "PRATT: Ah. (nodding sagely) Musca domestica."
    effects: {cover: 2, flags_set: [biscuit_muddied]}
  - key: b
    label: "Leave her shining."
    line: "(CASH leaves her as she is. The sun hits her. She is the most beautiful thing in Big Lonesome.)"
    reply:
      - "PRATT: (arriving, shading his eyes) Good Lord. She looks like a cathedral organ."
      - "NELL: She looks like money."
      - "CASH: She looks like a horse."
      - "PRATT: She looks like money, Cash."
    effects: {cover: -2}
```

**Mission complete.**

---

## Fail conditions
| Trigger | Result |
|---|---|
| Two or more gang horses escape beyond 2 km | Mission fails: "The horses got away. Hob will never recover." Restart at Objective 4. |
| Player kills Orville | Not a fail. Honor -10. Hob is quiet all evening. Orville's side chain is closed and his mother appears at the Soddy in black, asking strangers if they knew her boy. (This is intentionally sad.) |
| Biscuit is hurt to zero health | Standard horse-downed rules (horse agent). |

## Optional and ambient lines
- **HOB** (any time near the horse line, Chapter 1): "Turnip Augustine. Mrs. Doyle Catherine. Two-Fifty... Two-Fifty doesn't have a middle name. Nell won't let me."
- **HOB:** "A horse knows. Horse always knows what you are. Horse doesn't care, is the nice thing."
- **TALLGRASS BOY** (knocked flat, sitting in grass): "That was the best day of my life."
- **ORVILLE** (if `orville_fan`, random encounter in Big Lonesome): "Mr. Calloway! I relocated you a horse! ...It's yours. It's your horse. I brought it back."

## Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Dentist: rich man / mustang / Turnip | +5 / -2 / 0 | |
| Orville: shoot hat / tie up / sign | 0 / 0 / -5 | +2 / +5 / 0 |
| Mud: muddy / shining | +2 / -2 | |
| Kill Orville | | -10 |

## Rewards
- Horse bond +2 levels with Biscuit (brushing, feeding, chase).
- Horse care actions unlocked (brush, feed, calm), herding.
- $20 if Orville is turned in.
- Flag `hob_breeding_dream` for Chapter 2.
