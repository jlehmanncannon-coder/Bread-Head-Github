# ch5_parasol_season: Parasol Season

| Field | Value |
|---|---|
| Chapter | 5 (new mission; slots after `ch5_nanny`, before `ch5_tableland_stage`) |
| Giver | none (agency scheme: Agent Mabel Tuttle) |
| Start | the Glare, a salt flat between Last Resort and Mild Peril, noon |
| Prerequisites | `ch5_nanny` |
| Unlocks | `ch5_tableland_stage` (Nell is waiting at camp with a timetable) |
| Teaches / showcases | **body heat** (a heat-stroke meter for rider and horse in open desert); **moving shade** as cover and as a trap; agency evasion on a featureless flat (dust devils, salt crust, mirages); shooting non-lethally at objects (parasol ribs, wagon traces) |
| Length | 20 to 30 minutes (plus 5 if Plunketted) |
| Reason to exist | Nanny failed by being relentless; Mabel tries the opposite: comfort. In a desert, comfort is the most dangerous weapon there is. And Lettie needs one long ride alone with Cash before the bank, so the reveal has something to break. |
| Best laugh | Barty, standing in the shimmer on the salt flat in a heat-haze-coloured suit with wavy cardboard edges: "I am not Agent Finch. I am a mirage." **LETTIE:** "Cash. That mirage has a moustache." |

**Cast present:** Cash, Lettie. Agency: Mabel Tuttle, Barty Finch, Lazarus Quiet, Mr. Pomfrey
(Plunketted branch only). New: Agent Millicent Thrush, Agent Ivy Starling, Agent Cuthbert Ladle.

**Agency discretion rule in this mission:** Lettie is with Cash for all of it, so Plunkett never says
"Harrowgate" or "heir" in her hearing. Agents call him "the gentleman" or "Mr. H." Lettie believes
they are, as Cash has always told the gang, "bounty hunters with lemonade".

---

## Part 1: The Glare

**[Noon. A white salt flat six kilometres across, so bright the sky looks grey by comparison. Heat
shimmer turns the far canyon mouth into a wobbling stripe. CASH rides Biscuit; LETTIE rides beside him
on her paint, a bandana over her nose. Cash's collar is still damp from the spa hotel's laundry chute.]**

> **LETTIE:** You want to tell me why you came out of a laundry chute?
> **CASH:** I was being chased.
> **LETTIE:** By who?
> **CASH:** An old woman.
> **LETTIE:** *(a long look)* Was she fast?
> **CASH:** No. That was the worst part.

### 1. Cross the Glare
- **Heat mechanic (new):** a **Heat** meter for Cash and one for Biscuit (0 to 100). In direct sun on the
  flat, Heat rises ~1.2/s at a gallop, ~0.5/s at a walk; shade, water or a wet bandana lowers it. At 70:
  screen edge shimmer, aim sway +30%. At 90: stagger. At 100: collapse (see Fail). Biscuit at 100 refuses
  to gallop. HUD hint: `The Glare punishes speed. Walk in the sun, run in the shade.`
- There is no shade on the Glare. That is the point.

**Ride banter (first 90 seconds):**
> **LETTIE:** Forty-seven to forty-five.
> **CASH:** You've never been forty-seven.
> **LETTIE:** I've been forty-seven since the dam. You were looking at a peach.

### 2. The mirage
- At 1.5 km a figure appears in the shimmer: a man standing perfectly still in a suit painted in wavy
  bands of pale blue and white, cardboard edges cut in ripples, a sun-hat painted the same. This is
  **AGENT BARTHOLOMEW "BARTY" FINCH**.
  > **BARTY:** *(not moving his lips much)* I am not Agent Finch. I am a mirage.
  > **LETTIE:** Cash. That mirage has a moustache.
  > **BARTY:** *(wavering, gently, side to side, for effect)* Mirages often have moustaches, madam. It's the heat. Please keep riding. Toward the lemonade.
  > **CASH:** What lemonade?
  > **BARTY:** *(stricken; he has said too much)* ...There is no lemonade. I am a mirage. The lemonade is *also* a mirage. *(beat)* It's very cold, though.
- `[INTERACT: ride past]` / `[INTERACT: knock him over]` (he falls flat, still in character: "A mirage has fallen. Nobody saw. Nobody can see a mirage.") Either way he waves a white handkerchief over his head: a signal.

---

## Part 2: The Scorch Ladies' Shade & Lemonade Mission

**[Over a low swell in the salt, a procession comes into view. Twelve AGENTS in dove grey linen walk in
two perfect lines, each holding a white parasol at precisely the same angle, so that the twelve
parasols make one long continuous stripe of shade that moves across the flat like a cloud on legs.
Behind them: a lemonade wagon hung with a striped awning; a canvas bath tent with a hand-painted sign,
COLD BATHS, GRATIS; a string quartet seated under a second awning on a flatbed, playing something cool
and Viennese. A banner on poles: THE SCORCH LADIES' SHADE & LEMONADE MISSION. At the front, AGENT MABEL
TUTTLE, in a pith helmet with a veil, a parasol in one hand and a coiled lasso on her hip like a
bandolier.]**

> **MABEL:** *(beaming, calling across the salt)* Travellers! Weary travellers! Shade! Lemonade! A cold bath, and a fresh shirt for any gentleman whose shirt has been through a *laundry chute*.
> **CASH:** *(very quietly)* Oh no.
> **LETTIE:** How does she know about the laundry chute?
> **CASH:** It's a small town.
> **MABEL:** *(producing a printed card and holding it up so he can read it, but turning it so Lettie can't)* 

> **(Card, on screen):** *Today's Capture: An Oasis. (Shade Provided.)*

> **LETTIE:** Why do the charity ladies all have rope?
> **MABEL:** For the tents, dear.
> **LETTIE:** There are two tents.
> **MABEL:** *(serenely)* They're very *big* tents.

**[AGENT MILLICENT THRUSH, lean, sixty, a parade-ground voice, steps out of the line with her parasol at
the slope like a rifle.]**

> **THRUSH:** Parasols! By the left! *Shade the gentleman!*

**[Twelve parasols swing toward CASH in one motion, and the long stripe of shade glides across the salt
to cover him. It is astonishingly cool. Biscuit sighs audibly. Cash's Heat meter drops by half.]**

`[HABIT CHECK: refined (touch your hat brim and murmur "Ladies" to the parasol line, as one does to a passing promenade) / rough (spit on the salt) | -2, witness chr_lettie]`
- If refined: **LETTIE:** "Did you just say 'ladies' to the bounty hunters?" **CASH:** "They're ladies." **LETTIE:** "They've got *rope*." **CASH:** "They're ladies with rope."
- If rough: **THRUSH:** *(wounded)* "Oh, *sir*." **LETTIE:** *(pleased)* "That's the spirit."

### 3. The moving shade
- **Mechanic:** the parasol line is a moving 30 m shade zone. Inside it Heat falls fast. It always
  drifts toward Cash. While Cash is in the shade, **agents can lasso** (standard lasso struggle from
  `ch1_cordially_invited`). Outside it, the sun cooks him. The player has to use the shade in short
  bursts: dip in, cool down, break out before the lassos land.
- **Getting out:** the canyon mouth is 4.5 km away. The caravan moves at walking pace but has the
  wagon (and a buggy with Agent Quiet and a net cannon) to cut corners.
- **Tools on the flat:**
  - **Shoot parasol ribs** (non-lethal; agents can't be hurt, as ever): each shot parasol collapses;
    its agent drops out of the line to the wagon for a new one. Fewer parasols = a smaller shade zone.
    Lettie can be ordered to do this (`[COMMAND: parasols]`), and enjoys it.
  - **Dust devils** (2 to 3 spawn randomly, last 20 s): riding inside one blocks lassos and lowers Heat
    a little (wind) but drains stamina.
  - **Salt crust:** pale patches break under the wagon and the buggy, bogging them for 10 s. Biscuit
    steps over them if walking, breaks them if galloping.
  - **The lemonade wagon's traces:** shoot the trace pins and the wagon stops; the mules wander off to
    the bath tent and refuse to leave.
- **Agent barks:**
  - **THRUSH:** "Close the shade! Close the shade! Gentleman to the centre!"
  - **AGENT IVY STARLING** *(young, pink, sunburnt, delighted)*: "Agent Starling, parasol down! I'm exposed! I'm EXPOSED, Agent Thrush!" **THRUSH:** "Hat on, Starling! We are not animals!"
  - **AGENT CUTHBERT LADLE** *(on the lemonade wagon, ladle in hand, aggrieved)*: "It's freshly squeezed! Do you know how far a lemon is from here? It's TWO THOUSAND MILES!"
  - **MABEL:** "Oh, he's running in the sun! Running in the sun is *terrible* for the complexion! Ladies, he's going to *freckle*!"
  - **MABEL:** "Mr. H., if you won't take the bath, at least take a *hat*!"
  - **QUIET** *(card, held up from the buggy as it draws level)*: "MR. QUIET HAS BROUGHT A PARASOL FOR THIS TOO."
- **Lettie barks:**
  - "Forty-eight. Forty-nine. Parasols count."
  - "They're not shooting. Why aren't bounty hunters shooting?"
  - "That big one with the cards is gaining on us and he's not even running."
  - "Cash, your horse wants the bath more than you do."

---

## Part 3: The lemonade

**[At the 3 km mark the lemonade wagon, if it hasn't been stopped, swings across the route ahead. If it
has been stopped, AGENT LADLE runs after them on foot with a tray. Either way: a frosted glass of
lemonade, held up on a silver salver, glittering with condensation, inches from CASH's face. MABEL rides
up alongside on a white mule, parasol up, smiling.]**

> **MABEL:** Just a sip, Mr. H. You look *parched*. It's a very simple lemonade. Lemon. Sugar. Water. *(beat)* A little something to help you rest.
> **LETTIE:** *(drawing level on the other side, dry-mouthed)* I'll have it if he won't.

```choice
id: ch5_parasol_season.lemonade
prompt: "MABEL: Just a sip, Mr. H. A little something to help you rest."
witnesses: [chr_lettie]
timer_s: 8
default: a
options:
  - key: a
    label: "Drink it."
    tag: refined
    line: "CASH: (taking the glass, as one does, by the stem, and drinking it in three proper sips) ...Chamomile."
    reply:
      - "MABEL: (delighted) And a touch of valerian! You've a lovely palate, Mr. H."
      - "CASH: (blinking slowly) You put a sleeping draught in a lemonade."
      - "MABEL: A *resting* draught. We never nap, dear. We merely let *you*."
      - "LETTIE: Cash? Why are you holding the glass like that?"
      - "(Cash is DROWSY for 90 s: screen soft at the edges, Heat rises 30% slower, lasso struggle needs 50% more presses. FOCUS still works. Fontcourt, in FOCUS: 'Wake up, young master. A gentleman does not swoon in public.')"
    effects: {cover: -2, flags_set: [drank_chamomile]}
  - key: b
    label: "Knock it away."
    tag: rough
    line: "CASH: (swatting the salver; the glass flies, glittering, and smashes on the salt) Not thirsty."
    reply:
      - "LADLE: (staring at the wet patch, already steaming dry) Two thousand miles."
      - "MABEL: (not cross at all) Oh, *well done*. Very rugged. Ladies, he's being rugged! Write it down for the report!"
      - "LETTIE: (approving, licking her lips) That was a waste of a lemonade."
    effects: {cover: 2}
  - key: c
    label: "Give it to Lettie."
    tag: kind
    line: "CASH: (passing the glass across Biscuit's neck to Lettie) Ladies first."
    reply:
      - "LETTIE: (drinking it all in one long swallow) Oh, that's GOOD. That's the best thing I've ever... (beat) ...ever... (she sways gently in the saddle)"
      - "MABEL: (horrified, dropping the parasol) That was for the GENTLEMAN!"
      - "THRUSH: (running up) Agent Tuttle, the lady's going! The lady's going over!"
      - "MABEL: Catch the lady! Catch her gently! Nobody lasso the LADY!"
      - "(Two agents catch Lettie as she slides out of the saddle and place her, asleep, in a deckchair that has appeared from the wagon. Mabel fans her. The quartet changes to a lullaby without being asked.)"
    effects: {honor: -1, flags_set: [lettie_drugged]}
```

### 3b. If `lettie_drugged`: the truce
- **Plunkett rule one applies to the client, and Mabel extends it to his friends.** The capture is
  suspended while Lettie sleeps (60 s cutscene, skippable). Mabel will not chase a man who has to carry
  his friend.
  > **MABEL:** *(fanning Lettie, sternly, to Cash)* This is very irregular, Mr. H. *(beat)* We'll call it a *pause*. Theme: "Intermission". Ladies, stand easy. Somebody bring the gentleman a hat. He's still not getting a bath.
  > **IVY STARLING:** *(putting a parasol over Cash without being asked)* Sorry, sir. Habit.
- Cash lifts Lettie onto Biscuit in front of him (Lettie's paint follows on a lead). The caravan stands
  in the sun and lets him go, parasols lowered like a guard of honour. Mabel calls after him:
  > **MABEL:** Same time next week, Mr. H.! The theme will be *Monsoon*!
- Skip to Part 4.

### 4. Otherwise: break for the canyon
- Final 1.5 km: Quiet's buggy makes its run with the net cannon. Bog it in salt crust, shoot a wheel
  pin, or out-turn it inside a dust devil. If drowsy, this is harder. On reaching the canyon shade the
  caravan halts at the edge of the salt, exactly on the line, as if there were a rule.
  > **MABEL:** *(through a speaking trumpet, unoffended)* Well run, Mr. H.! A lovely afternoon! Ladies, pack up the lemonade. Not the cake. We'll *eat* the cake.
  > **QUIET** *(card, held up from the stopped buggy, at 300 m; Cash can read it through the rifle scope if he cares to)*: "MR. QUIET WILL BE AT THE NEXT SPRING."

---

## Part 4: In the shade

**[A slot of shadow at the canyon mouth. A trickle of water down black rock into a hand-sized pool.
CASH and LETTIE sit with their backs to the cool stone. Biscuit drinks. If `lettie_drugged`, Lettie is
waking up slowly, head on her saddle, squinting. Otherwise she's soaking her bandana. She holds a white
parasol she has stolen from somewhere and has not explained.]**

> **LETTIE:** Bounty hunters.
> **CASH:** Bounty hunters.
> **LETTIE:** With a *string quartet*.
> **CASH:** They're from back east.
> **LETTIE:** They brought you a *bath*, Cash. Nobody's ever brought me a bath. People bring me a warrant. *(She opens and shuts the parasol, thinking.)* Why would bounty hunters want you clean?

```choice
id: ch5_parasol_season.why_clean
prompt: "LETTIE: Why would bounty hunters want you clean?"
witnesses: [chr_lettie]
options:
  - key: a
    label: "\"They want the horse.\""
    tag: blame
    line: "CASH: They don't want me, Lettie. They want her. (nodding at Biscuit) Somebody back east thinks she's stolen. They want her rider presentable for the courtroom. Juries hate a dirty horse thief."
    reply:
      - "LETTIE: (looking at Biscuit, who glows gold even in the shade) Is she stolen?"
      - "CASH: (honestly) No. She's mine. I promise you that."
      - "LETTIE: (nodding, satisfied) Then they can go to hell with their lemonade."
      - "(Biscuit puts her nose on Cash's shoulder. He doesn't push it away.)"
    effects: {cover: 5}
  - key: b
    label: "\"Maybe I'm secretly rich.\""
    tag: half_truth
    line: "CASH: Maybe I'm secretly rich, Lettie. Maybe I've got a railroad."
    reply:
      - "LETTIE: (a short, real laugh, the first in a while) Cash. Rich. (She shakes her head.) You don't even own socks."
      - "CASH: I own a sock."
      - "LETTIE: You own a sock. One. I've seen it. It's got a hole you could ride a horse through. (beat) Rich men have pairs, Cash."
      - "(She lies back against the rock, still smiling, and shuts her eyes. She has not thought about it for one second. That's the joke, and it's the saddest thing in the chapter.)"
    effects: {cover: 5, flags_set: [told_lettie_rich_joke]}
  - key: c
    label: "Ask about her pa."
    tag: deflect
    line: "CASH: Your pa. You said once he didn't like you putting on airs. What airs?"
    reply:
      - "LETTIE: (very still for a moment) ...Reading. Writing. Anything that looked like I thought I was better than the farm. (beat) I wasn't better than the farm. I just liked words."
      - "CASH: You write a good hand. The brochure—"
      - "LETTIE: (sharp) Pratt's brochure."
      - "CASH: (gently) Pratt's brochure."
      - "LETTIE: (after a while) You never tell me anything, you know. I tell you about the farm and the river and my pa, and you tell me your name was on a luggage tag. (beat) One day you're going to tell me something real, Cash, and I'm going to be so surprised I fall off a horse."
    effects: {cover: 0, loyalty: {chr_lettie: 1}, flags_set: [lettie_one_day_real]}
```
- **Builders:** `lettie_one_day_real` and `told_lettie_rich_joke` both feed her `ch5_the_long_ride`
  trial line. If `told_lettie_rich_joke`: Lettie at the trial: "He told me. Out on the Glare. He said
  'maybe I've got a railroad'. And I laughed. *(beat)* I laughed at him." If `lettie_one_day_real`: "I
  said one day he'd tell me something real and I'd fall off a horse. *(beat)* I didn't fall off. I
  wanted to."

**[They sit. Then LETTIE opens the stolen parasol and holds it over both of them, though they're
already in the shade.]**

> **LETTIE:** Forty-nine to forty-five.
> **CASH:** Forty-five to forty-nine.
> **LETTIE:** *(not opening her eyes)* I'll allow it. Once.

**Mission complete.**

---

## 4c. If Plunketted (systemic loop, desert variant)
- Fade. **"PLUNKETTED."** Wake aboard **the Courtesy**, parked on the Last Resort water-tank siding,
  shutters drawn, a block of ice the size of a trunk in a zinc tub in the corner and a hand-cranked fan
  blowing across it, cranked by a junior agent. Cash is bathed, shaved, in **white tie**, cool for
  the first time all chapter.
  > **POMFREY:** Good afternoon, Mr. Harrowgate. Agent Tuttle sends her compliments and says you were "very nearly a perfect guest". The ice is from Grand Terminus. It travelled further than you did today, sir, and in better spirits.
- Escape the car (standard variants; desert addition: the ice tub can be tipped to flood the corridor
  and slide the guard off his feet).
- On escape: **POMFREY** throws a white parasol after him. "Sir! Your shade!"
- Lettie is waiting at the canyon mouth with both horses (the agency delivered Biscuit and the paint
  with a claim ticket). If Cash arrives in white tie: **LETTIE:** "...Did they *marry* you?" (Cover -10,
  standard Evening Dress penalty on reaching camp; Part 4 then plays with that line added before the
  choice.)

## Fail conditions
- Heat collapse (Cash's Heat at 100 for 3 s): not a fail; it's a capture. The agents catch him as he
  falls, into a deckchair. Plunketted (4c).
- Lettie downed by heat (can't happen if `lettie_drugged`; otherwise her Heat tracks Cash's at 80%):
  Cash must give her water within 20 s or the mission fails with **LETTIE:** *(sitting down in the salt)*
  "I'm going to stay here and be a mirage."

## Optional and ambient lines
- **BARTY** *(if passed again on the way back in free roam)*: "Still a mirage, sir. Long shift."
- **THRUSH** *(to her line, as they march)*: "Angle, ladies! Angle! A parasol is a promise you make to the sun!"
- **IVY STARLING** *(to Cash, if he rides close)*: "I'm very sorry about all this, sir. My first desert. Is it always this... *flat*?"
- **LADLE** *(lamenting)*: "I squeezed six hundred lemons. On a train. In a *corridor*."
- **QUARTET** *(builder note)*: plays a slowed, sweet string arrangement of the Harrowgate Quadrille when Cash is inside the shade. `[HABIT CHECK: refined (hum along; it is his christening waltz) / rough (whistle something else, badly) | -2, witness chr_lettie]` fires after 6 s in the shade. Refined: **LETTIE:** "What's that you're humming?" **CASH:** "Nothing. A cow song."
- **MABEL** *(theme cards dropped on the flat, collectible)*: *Today's Capture: An Oasis.* / *Next Week: Monsoon.* / *Contingency: A Light Drizzle.*

## Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Lemonade: drink / knock away / give to Lettie | -2 / +2 / 0 | 0 / 0 / -1 |
| Why clean: horse / rich joke / her pa | +5 / +5 / 0 | |
| Habit Check: "Ladies" to the parasol line | -2 | |
| Habit Check: humming the Quadrille in the shade | -2 | |
| Shooting at an agent (not a parasol) | | -5 |
| Returning in white tie (Plunketted) | -10 | |

## Rewards
- **White Parasol** (hand item: in desert sun it halves Heat gain at a walk; can't be used with a weapon
  drawn; Lettie's or Pomfrey's, depending on branch). Biscuit tolerates it.
- Collectible: Mabel's theme cards (3).
- Unlocks the **Heat** system for the rest of the Scorch and free roam.
- Flags: lemonade flag, `why_clean` flags.

## Notes for builders
- **Heat** is a Scorch-only status (systems: tie to time of day; noon peak). Parasol, shade, water,
  wet bandana and spa baths reduce it.
- **Shade zone:** a moving capsule volume following the parasol line's centroid; radius scales with
  number of open parasols (12 = 15 m, 6 = 8 m, 0 = gone). Agents in the line cannot be pushed out of
  formation except by shooting their parasols.
- **Non-lethal objects only:** parasols, wagon traces, wheel pins, the lemonade glass. Agents are flagged
  non-lethal as in `ch1_cordially_invited` (padded Plunkett waistcoats).
- **Discretion:** no agent line in this mission says "Harrowgate" while Lettie is within 20 m. Mabel's
  card is turned away from Lettie in the animation. Pomfrey (4c) can say it; Lettie isn't there.
- **Barty's costume** this chapter is the mirage. If another Chapter 5 script gives him a different
  costume, keep both: he has had a long chapter.
