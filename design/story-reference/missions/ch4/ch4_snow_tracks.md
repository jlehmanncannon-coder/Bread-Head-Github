# ch4_snow_tracks: Snow Tracks

| Field | Value |
|---|---|
| Chapter | 4 ("The Deep Dark"), outlined mission 2 of 8; mission 4 of 14 in the revised order |
| Giver | Henrietta "Hen" Okafor |
| Start | Frostbite Ridge camp, before dawn; hunting ground on the Chilblain benches above the tarn (about 3 km north-west) |
| Prerequisites | `ch4_the_grievance` (revised order; originally `ch4_pickaxe`) |
| Unlocks | `ch4_avalanche_season` |
| Teaches | **tracking** (reading spoor: age, weight, gait, freshness), **cold survival** (body-heat core, fire, shelter), **wolf pack AI** (circling, flanking, testing the fire line), and the only **voluntary full confession** outside Hard Questions (bible 6.6) |
| Length | 18 to 25 minutes |
| Reason to exist | The chapter's one beat that plays almost completely straight. Hen has known for five years and has never asked. This is the mission where she stops not asking. |
| Best laugh | Hen: "Your boots were handmade. Five years ago. Resoled since, badly. By you." |

**Note:** This scene is scripted and always plays, whatever Cover is (characters.md: Hen confronts him
anyway). If Hen is already In the Know from a Hard Questions encounter, see "Variant: Hen already knows"
at the end.

---

## Opening

**[Pre-dawn. Blue snow-light. The camp asleep under the stamp frame. CASH wakes to find HEN crouched at
the foot of his bedroll, already dressed, rifle slung, watching him. He is sleeping on his back with his
hands folded on his chest.]**

> **HEN:** You sleep like a man laid out for a viewing.
> **CASH:** Dee says that.
> **HEN:** Dee's right. *(standing)* Elk came through the ridge in the night. Big bull. Camp needs meat. Get your rifle.
> **CASH:** Why me?
> **HEN:** *(already walking)* You're quiet in snow. *(beat)* That's not a compliment. It's an observation.

**[As they pass the roof, CORNY, on the lookout chair, opens one eye, sees where they're going and who
with, and closes it again in a way that looks almost like a prayer.]**

---

## Objectives

### 1. Find the trail
- Hen leads up the ridge on foot, horses left on the line ("Elk hear hooves. Elk don't hear feet, if the
  feet are honest."). Tracking UI: **[STUDY]** a print to read it; each correct read fills a strip of
  the trail.
- **Hen teaches tracking** (tutorial lines, played straight, each print a lesson):
  > **HEN:** *(at the first print)* Bull. Heavy. See how the front hoof splays? He's carrying a lot of himself.
  > **HEN:** *(second)* Edges are sharp. Snow hasn't softened them. Two hours, no more.
  > **HEN:** *(third)* Left fore drags. Old injury. He fought for something and won, and he's still paying for it.
  > **CASH:** You can tell all that from a hole in the snow.
  > **HEN:** Everything leaves a hole in the snow.

### 2. Follow the bull (and the other tracks)
- The trail climbs through stunted pines onto the open benches. Between prints, Hen begins to read the
  other set of tracks on the hill: Cash's. Each observation fires as the player moves, unprompted, in her
  flat, devastating voice. The player can't stop them; Cash can only respond with the dialogue wheel's
  **[Grunt]** or **[Say nothing]**, which change nothing. That's the point.
  > **HEN:** *(not looking back)* You walk toes out.
  > **CASH:** So?
  > **HEN:** Dancing master does that to a boy. Teaches him to stand in the third position. Takes twenty years to walk it off. You haven't.
  ---
  > **HEN:** *(stopping to let him pass her on a narrow ledge; watching his feet)* Your boots were handmade. Five years ago. Resoled since, badly. By you.
  > **CASH:** Bought 'em off a dead man.
  > **HEN:** Dead man had your feet exactly. *(walking on)* Lucky.
  ---
  > **HEN:** *(on an icy slope)* Give me your hand.
- `[HABIT CHECK: refined (offer her his arm, crooked at the elbow, like escorting a lady in to dinner) / rough (grab her wrist and haul) | -2, witness chr_hen]`
  > If refined: **HEN:** *(looking at the offered elbow for a long moment, then taking it)* Thank you. *(three steps later)* Nobody's offered me an arm in my whole life. You do it like breathing.
  > If rough: **HEN:** *(hauled up, brushing off)* Better. *(beat)* You thought about it, though. I saw you think.

### 3. The stalk and the shot
- The bull is on the far bench, 140 m, in a meadow under a cornice. Stealth stalk (wind direction
  matters; Hen's whisper: "Wind's on your left cheek. Keep it there. If it's on the back of your neck,
  he knows your name.").
- Prone shot with the rifle. Clean-kill scoring per hunting systems. FOCUS is available.
  > In FOCUS: **FONTCOURT (V.O.):** "Breathe out, young master. A gentleman fires on the exhale."
- The player can take the shot or let Hen take it (prompt `[HOLD]` for 4 seconds hands it to her).
  - **If Cash shoots, clean:** **HEN:** "Clean. Straight through. You were taught to do that kindly. Somebody paid for kind."
  - **If Cash shoots, poorly:** **HEN:** *(already moving to finish it)* Don't. I've got him. *(after)* You flinched. Not at the gun. At the killing. That's not a bad thing to flinch at.
  - **If Hen shoots:** **HEN:** *(lowering the rifle)* You gave me the shot. *(looking at him)* You always give people the shot. Why?

### 4. The fire (the confrontation)
**[They dress the elk and drag it to a lee under an overhang. Cold UI begins to tick. Hen tells him to
make the fire while she sets the meat. CASH builds it.]**

- Fire-building interaction: gather wood, then **[BUILD]**. `[HABIT CHECK: refined (lay it as a perfect
  pyramid of graded sticks with kindling at the heart, the way a footman lays a drawing-room grate) /
  rough (heap it and light it) | -5, witness chr_hen]`
  - Either way the fire lights. The refined fire burns beautifully.
  > If refined: **HEN:** *(looking at the fire; quiet)* You lay a fire like a servant.
  > **CASH:** I've laid a thousand fires.
  > **HEN:** No. *(she sits)* You've watched a thousand. Somebody came into your room every morning before you woke and did that, and you lay in bed and watched them, because it was the most interesting thing in the house.
  > *(CASH says nothing. The fire pops.)*
  > If rough: **HEN:** *(watching it catch)* Took you five years to learn to make a fire that ugly. *(beat)* I watched you learn.

**[The wind drops. The snow-light goes gold. HEN pulls her knees up and looks at the fire, not at him. This
scene has no music.]**

> **HEN:** I'll tell you what I know. Then I'll stop talking, which you'll like.
> **HEN:** Your boots. Your feet. The way you hold a cup. You stand when a woman comes in, even me, even when I'm covered in elk. Your horse has better teeth than the Captain. You speak French to her when you think the line's asleep. I'm on the line at night. I'm always on the line.
> **HEN:** And the other day an old man in Pickaxe called you by a name, and you turned your head. Pratt's told everybody. Pratt thinks it means you're a professor.
> **CASH:** Corny turned his head too.
> **HEN:** Corny turned his head because you did. *(beat)* I don't know who you are, Cash. I know what you are. I've known since the first week.
> **CASH:** Five years.
> **HEN:** Five years. *(She pokes the fire.)* I'm not going to ask. I never asked. I'm going to sit here, and the fire's going to burn down, and you're going to tell me or you're not.

**[A long beat. Only the fire. The camera holds on HEN's face. She doesn't look at him. The choice timer
is generous and silent; the fire visibly burns down while it runs.]**

```choice
id: ch4_snow_tracks.the_truth
prompt: "HEN: I'm going to sit here, and the fire's going to burn down, and you're going to tell me or you're not."
witnesses: [chr_hen]
timer_s: 40
default: b
options:
  - key: a
    label: "Tell her everything."
    tag: confess
    line: "CASH: (after a long time) My name's Cornelius Phineas Harrowgate. The fourth. (beat) The railroad's mine. Or it will be, if I turn up and say 'present' at a meeting. I'm not going to turn up."
    reply:
      - "HEN: (absolutely still. Then, very quietly) Harrowgate."
      - "CASH: Yes."
      - "HEN: The Harrowgate."
      - "CASH: There's only the one. That's rather the problem."
      - "HEN: (a breath out, that might be a laugh) 'Rather.' (She looks at him at last.) Took you long enough."
      - "HEN: (turning back to the fire) The Captain's farm. Thorne's Crossing. Did you—"
      - "CASH: I was gone a year before it happened. My uncle did it. I read about it in a newspaper in a saloon in Adequate. I was robbing the saloon."
      - "HEN: (a long silence) All right."
      - "CASH: All right?"
      - "HEN: All right, I heard you. Not all right, it's fine. (beat) I'll watch the ridges for you. Grey suits, bowler hats. I'll tell you first."
      - "CASH: Why?"
      - "HEN: Because you told me. (she stands, brushing off snow) That's all I wanted. For five years. Somebody in this gang to tell me something before I worked it out."
    effects: {cover: 0, honor: 5, loyalty: {chr_hen: 5}, flags_set: [hen_in_the_know, confessed_to_hen]}
  - key: b
    label: "Lie to her."
    tag: deflect
    line: "CASH: I'm nobody, Hen. My father was in transport. I grew up around horses. I had a tutor for a while, before the money ran out. That's all it is."
    reply:
      - "HEN: (she listens to the whole thing without moving. Every word of it is true. She can tell. She can also tell it isn't the truth.)"
      - "HEN: (after a long beat) All right."
      - "CASH: You believe me?"
      - "HEN: I believe you said it. (She feeds the last stick into the fire.) It was a good lie. Every bit of it was true. That's the hardest kind to track."
      - "CASH: Hen—"
      - "HEN: (standing, not unkindly) Fire's out. Let's get the meat home."
    effects: {cover: 5, loyalty: {chr_hen: -3}, flags_set: [hen_lied_to_in_snow]}
  - key: c
    label: "\"Ask me in the spring.\""
    tag: half_truth
    line: "CASH: Ask me in the spring, Hen. Not now. Not up here. In the spring, if we're all still standing, ask me again and I'll tell you."
    reply:
      - "HEN: (she considers this the way she'd consider a track: age, weight, direction) That's a promise."
      - "CASH: It is."
      - "HEN: I'll hold you to it. (beat) I'll ask in the desert. There's no spring in the desert. I'll ask anyway."
      - "CASH: That's fair."
      - "HEN: (almost a smile) It's not. You're the one who'll have to answer."
    effects: {cover: 2, loyalty: {chr_hen: 1}, flags_set: [hen_ask_in_spring]}
```

- Writers' note for the reply in **b**: the lie is built from Cash's canonical true-but-misleading lies
  (characters.md). It is the most honest lie he tells in the game, which is why it hurts.

### 5. The storm
**[The light dies all at once. The wind comes back across the benches like a train. Snow goes sideways.
The fire gutters out.]**

> **HEN:** *(on her feet, rifle up)* Storm. We can't make camp in this. There's a line shack on the north bench, a kilometre. Leave the meat. *(beat)* No. Bring the meat. Wolves follow meat. *(beat)* No. Leave the meat. Wolves follow *us* if we bring the meat.
> **CASH:** Which is it?
> **HEN:** I'm deciding whether I like you.

- **Survival traversal:** whiteout (visibility 15 m), body-heat core draining. Hen leads; the player
  follows her lantern. If the player loses her (beyond 25 m), she calls out on a rhythm: "Cash. Here.
  Cash. Here." The camera can lose her; her voice cannot.
- **The coat beat.** Halfway, Hen stumbles; her core is lower than his (she gave him the good gloves at
  dawn without saying so). Prompt: `[GIVE COAT]`.

```choice
id: ch4_snow_tracks.coat
prompt: "(Hen is shaking. Your coat is warmer than hers. Its lining was re-stitched by Mr. Pomfrey last time you were Plunketted.)"
witnesses: [chr_hen]
options:
  - key: a
    label: "Give her the coat."
    tag: kind
    condition: "flag(hen_in_the_know)"
    line: "(CASH strips off his coat and puts it round her shoulders before she can argue.)"
    reply:
      - "HEN: (pulling it close; her fingers find the inside of the collar, where a small, neat monogram is stitched in silver thread) ...C.P.H."
      - "CASH: (through chattering teeth) Second-hand."
      - "HEN: Course it is. (she buttons it up to the chin) Thank you, Cornelius."
    effects: {honor: 3, flags_set: [hen_saw_monogram]}
  - key: b
    label: "Give her the coat."
    tag: kind
    condition: "not flag(hen_in_the_know)"
    line: "(CASH strips off his coat and puts it round her shoulders before she can argue.)"
    reply:
      - "HEN: (pulling it close; her fingers find the inside of the collar, where a small, neat monogram is stitched in silver thread) ...C.P.H."
      - "CASH: (through chattering teeth) Second-hand."
      - "HEN: It's warm. (beat) Whoever stitched this loved you. Or was paid to. Hard to tell, in good thread."
    effects: {cover: -2, honor: 3, flags_set: [hen_saw_monogram]}
  - key: c
    label: "Rip out the lining first."
    tag: rough
    line: "(CASH tears the silk lining out of his coat in one long pull, balls it up, stuffs it in his pocket, and gives her the coat.)"
    reply:
      - "HEN: (taking it, eyes on his pocket) Why'd you do that?"
      - "CASH: Lining's damp. Draws the cold."
      - "HEN: Silk doesn't draw the cold. (beat) Silk doesn't do anything except cost money."
    effects: {cover: 2, honor: 2}
  - key: d
    label: "Keep walking. Faster."
    line: "CASH: Shack's close. Move, Hen. I'll be right behind you."
    reply:
      - "HEN: (setting her jaw) I've walked through worse. With a regiment's laundry on my back."
      - "CASH: I know."
      - "HEN: You don't. (but she walks faster, and he stays a pace behind her, blocking the wind, the whole way)"
    effects: {}
```

### 6. Wolves
**[The line shack: a tin-roofed hut, door hanging. Inside, a cold stove and a woodpile. Hen gets it lit.
Outside, through the storm, a howl. Then three. Then too many to count.]**

> **HEN:** *(very calmly, at the window)* Nine. No. Eleven. Big pack. Hungry winter. They followed the meat. *(beat)* We left the meat.
> **CASH:** So why are they here?
> **HEN:** They followed the meat, and then they found something better. *(She looks at him.)* You smell of soap. You always smell of soap.

- **Wolf fight (night, storm, shack).** Arena: the shack, its lean-to, a woodpile, an ore cart on a
  stub of track, and the white dark beyond. Wolves circle at the edge of visibility, test with feints,
  then rush in pairs. The stove-light through the shack window is a pool the wolves avoid; the player
  can throw burning wood to make new pools (systems: torch-throw, 6 brands available).
- **Hen's barks (pack callouts; she reads them the way she reads tracks):**
  - "Two coming left. The grey's the feint. Shoot the black."
  - "That one's the mother. Don't. If she goes, the rest go mad. Shoot round her."
  - "They're testing the woodpile. They'll come over it, not round it."
  - "Behind you. *Behind you.* I'm not saying it a third time."
  - "Reloading. Stand where I can see you. *(beat)* That's not where I can see you."
  - "Young one. Stupid. Brave. Like Pip. Just scare him."
  - *(if Cash shoots a wolf in FOCUS)* "You go still before you shoot. Like a man waiting for applause."
  - *(after the pack leader falls)* "That's the boss. They'll think about it now."
- **Cash's barks:** "Get inside, Hen." / "I'm not leaving the door." / "Shoo. *Shoo.* Allez." *(French slips do not cost Cover here unless `hen_in_the_know` is not set: -2 on the first one only, and Hen says "Allez?" and nothing else.)* / "There's a lot of you and only one of me, and I'm told I taste of lavender."
- **The mother wolf:** if the player spares her (never shoots her), at 60% pack losses she howls and
  the pack withdraws. Honor +5. If the player kills her, the remaining wolves rush in one desperate wave
  and the fight is harder; no honor change.

### 7. Dawn
**[Morning. The storm gone. The benches blue and enormous and clean. Wolf tracks circle the shack in
rings, and lead away north. HEN is outside, crouching over them.]**

> **HEN:** *(reading)* They went home. Limping, some of 'em. *(beat)* They'll be back next winter and they'll remember us.
> **CASH:** Is that bad?
> **HEN:** It's just tracks.

**[On the walk back they find the elk, untouched, half-buried in fresh snow. Hen shoulders the front half
without asking. They come down the ridge into sight of the stamp mill and the smoke of Dee's fire.]**

**Ending variants (by the choice in Objective 4):**
- **`hen_in_the_know`:**
  > **HEN:** *(stopping at the top of the path)* Two things.
  > **CASH:** Go on.
  > **HEN:** One. I won't tell. Not the Captain, not Lettie. That's yours to do.
  > **CASH:** And two?
  > **HEN:** Two. *(she hands him back his coat, folded with the monogram inward)* Rider. Two miles. East ridge. Bowler hat. Polite. *(beat)* That's how it'll be, from now on.
- **`hen_lied_to_in_snow`:**
  > **HEN:** *(at the top of the path, not looking at him)* Good hunt.
  > **CASH:** Good hunt.
  > *(She goes down ahead of him. In camp, she drops the meat at Dee's fire. DEE looks at Hen's face, then at Cash's, and doesn't ask.)*
- **`hen_ask_in_spring`:**
  > **HEN:** *(at the top of the path)* Spring.
  > **CASH:** Spring.
  > **HEN:** I'm marking it. *(She cuts a small notch in the stock of her rifle with her knife, next to many other notches, each for a reason she has never explained.)*

**Mission complete.**

---

## Variant: Hen already knows
If `hen_in_the_know` was set earlier (Hard Questions), Objective 4 plays differently: Hen still lists her
evidence, then says: "I know all that. I'm saying it out loud so you'll know what other people can see."
The choice becomes:
- **a** "What else can they see?" (Hen lists Pip's bowing, Biscuit's teeth and the waltz: a sorted list of
  Cover hazards; sets `hen_cover_briefing`, which systems can use to show Cover hazard tooltips for the
  rest of the chapter.)
- **b** "Thank you." (Hen: "Don't. Just stop humming that waltz.") Both: no Cover change, loyalty +2.

## Fail conditions
| Trigger | Result |
|---|---|
| Body-heat core reaches zero in the storm | Fail: "The Hollerhorns kept him." Restart at Objective 5 with a longer lantern rhythm from Hen. |
| Hen is downed by wolves (she can be downed, not killed; revive window 20 s) | Fail if not revived: "Hen stayed out with the wolves." Restart at Objective 6. |
| The elk is spooked three times during the stalk | Not a fail: the bull runs to a second bench; the stalk repeats there. Hen: "Wind. On your *neck*." |

## Optional and ambient lines
- **HEN** (on the trail, if the player stops to look at the view): "Pretty. Doesn't care about you. That's what I like about it."
- **HEN** (if the player studies Cash's own footprints with [STUDY]): "Toes out. Told you."
- **HEN** (if the player tries to ride instead of walk): "Elk hear hooves. Elk don't hear feet. Leave her." *(Biscuit, left behind, makes a sound that is not quite a whinny and is mostly an opinion.)*
- **HEN** (in the shack, between waves): "I was a laundress for the cavalry. I know every kind of shirt there is. Yours was ironed by someone who did it for a living."
- **CASH** (in the shack, warming his hands): "This is the worst hotel I've ever stayed in." **HEN:** "How many have you stayed in?" **CASH:** *(beat)* "...One. This one."
- **CAMP BARK, LETTIE** (after the mission, to Hen): "What did you two talk about?" **HEN:** "Elk." **LETTIE:** "For a whole night?" **HEN:** "Big elk."
- **CAMP BARK, DEE** (if `hen_in_the_know`, quietly, to Hen, overheard): "You too?" **HEN:** "Since the boots." **DEE:** "Since the spoon."

## Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Offer arm on icy slope (refined) | -2 | |
| Footman's fire (refined) | -5 | |
| The truth: confess / lie / ask in spring | 0 (Hen In the Know; Trust bonus later) / +5 / +2 | +5 / 0 / 0 |
| Coat: give it (In the Know / not) / rip lining / keep walking | 0 / -2 / +2 / 0 | +3 / +3 / +2 / 0 |
| French to the wolves (first time, Hen not In the Know) | -2 | |
| Spare the mother wolf | | +5 |

## Rewards
- Elk meat (camp provisions +3 days; Dee: "Elk stew. It's a different stew." It is a different stew. She
  is visibly furious about it).
- Bull elk pelt (trapper value; Hen says to keep it: "You'll want it where you're going." She means the
  next night. She might not.)
- Tracking skill unlocked: **[STUDY]** in free roam now shows freshness and weight.
- Flags: one of `hen_in_the_know`, `hen_lied_to_in_snow`, `hen_ask_in_spring`. Downstream: `ch5_the_long_ride`
  Hen's trial line is "He lied to me in the snow." if `hen_lied_to_in_snow`; if `hen_ask_in_spring`, Hen
  asks the question again in the Scorch (a Ch5 side beat).
- If `hen_in_the_know`: Hen's agent-warning barks are enabled for the rest of the game (systems: she
  calls out Plunkett squads in free roam before they arrive: "Two Plunketts, east ridge, one has a cello.").

## Notes for builders
- No music in Objective 4 except wind and fire. Do not add a sting on the confession. The scene is the
  chapter's mandatory straight beat (bible 2.2).
- Hen never says "Harrowgate" until Cash does.
- Wolves should feel like a pack with a plan, not a spawn wave: the nature and AI agents' pack logic
  (feints, flanks, leader) is the point of the fight.
- Location: suggested on the Chilblain benches between Chilblain Tarn and Old Avalanche Camp (world.json
  `chilblain_tarn`, `old_avalanche_camp`); the line shack is a new small POI.

---

## New named characters in this mission
None. (Hen, Cash, Fontcourt in FOCUS; Corny and Dee in cameo.)
