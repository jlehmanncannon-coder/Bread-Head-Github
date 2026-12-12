# ep_one_big_bang: One Big Bang

| Field | Value |
|---|---|
| Chapter | Epilogue, mission 4 of 10 (new) |
| Giver | Goldie and Nell (jointly; they argue about who) |
| Start | Hesitation Ridge, above the coal town of Coalbrook, 9 km north-east of Second Thoughts |
| Prerequisites | `ep_the_jug_line` |
| Unlocks | `ep_due_process` (with `ep_under_the_track`) |
| Gang present | Goldie, Nell, Rufus |
| Characters | Winnie Harrowgate, Ida Cutler (Coalbrook miners' delegate), Mr. Silvanus Crote (manager, Hollow Ridge Coal & Coke), Odette (Chairman endings) |
| Showcases | traversal in an old mine with gas pockets, defending a blast site, the biggest explosion in the game, a locomotive chase through the brand-new tunnel |
| Length | 22 to 28 minutes |
| Reason to exist | Ties off Goldie (the big bang running gag, fourth time, and her chemistry), Nell (the locomotive and the four refused applications), Rufus (the clover), and gives Winnie her last scene as an engineer rather than an heir. |
| Best laugh | After the blast, in total ringing silence, Goldie, very quietly: "...That was a big bang." |

Ending tags as defined in `ep_second_thoughts`.

## Why the ridge (by ending)
Coalbrook sits behind Hesitation Ridge. The only way out is Mr. Crote's toll road, so miners buy their
food at Crote's store at Crote's prices and sell their coal to Crote at Crote's prices. A tunnel would let
a railroad in. Crote would prefer it didn't.

| Ending | Who wants the tunnel | Crote works for |
|---|---|---|
| `[CHAIRMAN+]` | the H.T., by Cash's order; Winnie is his Chief Engineer | himself (private coal baron) |
| `[CHAIRMAN-]` | the gang, to reopen the miners' way out after Cash closed the Coalbrook branch; Winnie resigned and came to help them | the H.T. (Cash's own coal subsidiary) |
| `[COUSIN]` / `[HORSE]` | the H.T. under Winnie, who designed the tunnel herself | himself |
| `[PEOPLE]` | the People's Line (Hickory Extension, phase two); Winnie consults for a dollar | himself |
| `[WALKOUT+L]` | the gang, quietly helped by Winnie (not yet Chair) | the H.T. under Thaddeus (Consolidation) |
| `[WALKOUT-L]` | the gang, of which Winnie is now a member: she ran away too | the H.T. under Thaddeus |

---

## Objectives

### 1. The survey
**[CUTSCENE: a ridge top in autumn wind. GOLDIE and NELL stand over a survey drawing weighted with
rocks. WINNIE kneels beside it with a slide rule. RUFUS sits nearby holding his four-leaf clover in both
hands.]**
> **GOLDIE:** *(loud)* There's a mountain in the way.
> **NELL:** Then there's a mountain in the way for about four seconds.
> **WINNIE:** *(not looking up)* Three hundred and ten metres of shale, sandstone, and an old coal seam
> with firedamp in it. *(beat)* Four seconds is optimistic. I'd say three.
> **GOLDIE:** *(staring at Winnie with love)* Say "firedamp" again.
> **WINNIE:** Firedamp.
> **GOLDIE:** Cash. CASH. She says *firedamp*. Where'd you find her?
> **CASH:** At a ball. She asked me to steal a filing cabinet.

Winnie, by ending:
- `[CHAIRMAN+]` **WINNIE:** "Chief Engineer, Cornelius. You gave me the title and then you gave me the
  budget. Nobody gives anybody the budget." **CASH:** "You read the ledgers since you were twelve." **WINNIE:**
  "Since I was *eleven*. I lied about twelve to seem less strange."
- `[CHAIRMAN-]` **WINNIE:** *(cold)* "I resigned in May. You closed Coalbrook because the line ran at a
  four per cent loss. It ran at a four per cent loss because it carried *people*." *(beat)* "Hand me the
  chalk."
- `[COUSIN]` **WINNIE:** "I'm the Chair of the largest railroad in the country and the Board still sends
  my memoranda to Father's old office. I come out here to be listened to by rocks." `[HORSE]` adds: "The
  Chair Emerita seconded the tunnel. Mr. Quince wept."
- `[PEOPLE]` **WINNIE:** "I chair the H.T. on weekdays. On Sundays I consult for the People's Line for a
  dollar. The People's Line is in arrears. I've never been happier."
- `[WALKOUT+L]` **WINNIE:** "If Father finds out I'm here he'll *consolidate* me." *(beat)* "Marshal
  Bligh says soon. Until then I'm surveying."
- `[WALKOUT-L]` **WINNIE:** *(in a duster that doesn't fit, a revolver she holds like a protractor)* "I
  ran away in March. It took me twenty-six years. You made it look so easy." **CASH:** "It wasn't." **WINNIE:**
  "*Nothing* about it is easy. Do you know nobody *does your laundry*?"

> **IDA CUTLER** *(Coalbrook miners' delegate, black to the elbows, arriving up the path)*: "You the
> tunnel people? *(looks at them: an heir, an heiress, a dynamiter, a driver, and a man holding a
> clover)* ...You're the tunnel people." *(beat)* "Crote knows. He's sending men up the toll road. You've
> got an hour."

### 2. Into the old seam (traversal)
- Goldie needs three charge chambers drilled into an abandoned seam that runs under the ridge. Cash and
  Goldie go in with lamps; Nell stays to bring the engine round; Rufus insists on coming.
- **Firedamp:** pockets of gas shown by a canary in a cage (the canary droops near gas). Lamps near
  gas = a flash fire (damage, not instant death). Use Winnie's safety lamp (a closed lamp that flickers
  blue near gas) to route around them.
- **Charge placement** at three chambers. At each, Goldie asks for a different "pinch".

**Goldie's chemistry beat (second chamber).**
> **GOLDIE:** *(packing)* Nitro's twitchy. Dope's lazy. Mix 'em right and you get—
`[HABIT CHECK: refined (finish her sentence, with the chemistry) / rough (let her finish) | trust -2, witnesses: Goldie, Rufus; Goldie's delight is the point]`
If rough, Goldie finishes it herself, then looks at him: "You *knew* that. I could see you knowing it." If refined:
> **CASH:** *(automatically)* —a lower detonation velocity with better heave. Better for shale.
> **GOLDIE:** *(stopping, a stick of dynamite in each hand)* Say "heave" again.
> **CASH:** I had a tutor.
> **GOLDIE:** I KNOW you had a tutor. I've known for a YEAR. I just like hearing it. *(beat, quieter)* Do
> you know what I'd have given for a tutor? I learned it off a chemist's assistant's shelf, with the
> labels half rubbed off. I lost two fingers finding out which one said "stable".

```choice
id: ep_one_big_bang.recipe
prompt: "GOLDIE: Little stick for the lock, big stick for the feelings. How big do you want it?"
witnesses: [chr_goldie, chr_rufus]
options:
  - key: a
    label: "Winnie's numbers."
    tag: refined
    line: "CASH: Exactly what Winnie calculated. Not a gram more."
    reply:
      - "GOLDIE: (sighing like a child told it's bedtime) Fine. Fine. Responsible. A responsible bang."
      - "WINNIE: (down the speaking tube, delighted) Thank you, Cornelius."
    effects: {honor: 2, flags_set: [bang_calculated]}
  - key: b
    label: "Big stick for the feelings."
    tag: rough
    line: "CASH: Big stick. For the feelings."
    reply:
      - "GOLDIE: (beaming, packing three more sticks) For the FEELINGS."
      - "RUFUS: (holding up the clover, nervous) What feelings?"
      - "GOLDIE: ALL of 'em, Rufus."
    effects: {loyalty: {chr_goldie: 2}, flags_set: [bang_feelings]}
  - key: c
    label: "Ask Goldie."
    tag: kind
    line: "CASH: You're the chemist. You tell me."
    reply:
      - "GOLDIE: (very still) ...Nobody ever called me that."
      - "CASH: Chemist."
      - "GOLDIE: (packing, precise, quiet, then not quiet) Winnie's numbers plus eleven per cent. For the firedamp. And for me."
    effects: {loyalty: {chr_goldie: 3}, trust: 2, flags_set: [bang_chemist, amends_goldie]}
```

### 3. Crote's men (defend the blast site)
**[Above ground. The toll road. A wagon train of company guards in black slickers, and a fat man on a
white horse with a gold watch chain and a cigar: MR. SILVANUS CROTE.]**
> **CROTE:** That ridge is company property. That *rock* is company property. The *air* in that tunnel,
> if there's ever a tunnel, will be company property. Come out and nobody gets billed.
- `[CHAIRMAN-]` add: **CROTE:** *(seeing Cash, removing his hat)* "Mr. Chairman! Sir! I'm defending your
  ridge, sir! Against these *outlaws*!" **CASH:** "I know." **CROTE:** "...Sir? Which side are you on?" (He
  waits. The player's answer is the next fight: Cash can draw on Crote's men, and does, by default.)
  **CASH:** "Theirs." **CROTE:** "That's not *how* it *works*, sir!" *(sets `amends_winnie`)*
- **Gunfight:** hold the ridge-top cutting for 3 minutes while Goldie wires the charges. Crote's guards
  come up the toll road with a steam winch wagon (shoot the boiler to stop it), a Gatling on a mule (kill
  the gunner, not the mule; honor -5 for the mule), and riflemen on the spoil heaps. Nell circles the ridge
  in a borrowed tank engine on the miners' tramway, providing moving cover fire with a scattergun from the
  cab: **NELL:** "Two on the spoil heap! I'm coming round in forty seconds! Forty! Thirty-nine!"
- Ida's miners join with pick handles and coal lumps at 90 s.

**Barks.**
- **GOLDIE:** "Stay out of the cutting! Don't stand on the wire! That's not a big bang yet. You'll know a big bang!"
- **RUFUS** *(as a bullet passes through his hat and another his sleeve)*: "THAT ONE MISSED ME TOO! It's the clover! It's not lucky, Cash, it's UNLUCKY at being UNLUCKY!"
- **WINNIE** *(firing from behind the theodolite)*: "Forty degrees, twelve metres, left of the winch! I don't know if that's helpful! It's *accurate*!"
- **CROTE:** "Bill them! Bill them for every bullet!"
- **IDA:** "That's for the store prices, Crote! That one's for the scales!"

### 4. Rufus
**[The cutting is held. Goldie runs out the wire. A head count. RUFUS is missing. A cheerful voice
echoes from inside the seam.]**
> **RUFUS:** *(off, from deep inside)* I dropped the clover! I'm getting it! Go ahead without me!
> **GOLDIE:** RUFUS, THE CHARGE IS LIT. *(beat)* IT'S A SLOW FUSE. TWO MINUTES.

```choice
id: ep_one_big_bang.rufus
prompt: "GOLDIE: Two minutes. Do I cut it?"
witnesses: [chr_goldie, chr_nell, chr_rufus]
timer_s: 6
default: b
options:
  - key: a
    label: "Cut the fuse."
    tag: kind
    line: "CASH: Cut it. Nobody's worth a tunnel."
    reply:
      - "GOLDIE: (cutting it) Cut."
      - "RUFUS: (emerging, covered in soot, holding the clover) Oh. You didn't have to stop for me."
      - "GOLDIE: (relighting, softly) Yes we did, Rufus."
    effects: {honor: 3, trust: 2}
  - key: b
    label: "Go in after him."
    tag: rough
    line: "CASH: (already running in) Keep it lit!"
    reply:
      - "GOLDIE: (to Nell, shouting) HE SAID KEEP IT LIT."
      - "NELL: (clicking a stopwatch) One fifty-eight. Go."
    effects: {honor: 2, trust: 3, loyalty: {chr_rufus: 3}, flags_set: [saved_rufus_in_seam]}
    goto: rescue
  - key: c
    label: "Trust his luck."
    line: "CASH: He's been struck by lightning twice. He'll be fine."
    reply:
      - "WINNIE: (horrified) That's not statistics, Cornelius, that's SUPERSTITION."
      - "CASH: It's Rufus."
      - "GOLDIE: (watching the fuse burn, then the tunnel mouth, then the fuse) ...It's Rufus."
    effects: {honor: -3, flags_set: [trusted_rufus_luck]}
```
#### rescue
A 115-second run into the seam (gas pockets, a rotten ladder, the canary is now fainting dramatically).
Find Rufus, who is kneeling in the dark, perfectly calm, holding the clover. Carry him if needed. Burst
out of the seam mouth as the timer hits zero.
> **RUFUS:** *(being carried, cheerful)* You came in for me.
> **CASH:** You were in a mountain full of dynamite.
> **RUFUS:** I know. *(beat, sincere, the most sincere thing in the mission)* Nobody ever comes *in*,
> Cash. They wait at the top of the well and shout. You came *in*.

- Option c: Rufus walks out on his own, unharmed, at 0:01. He is fine. Nobody is happy about it.

### 5. One big bang
**[CUTSCENE: everyone flat behind the spoil heap. GOLDIE holds the plunger. She looks at Cash.]**
> **GOLDIE:** That's not a big bang.
> **CASH:** You'll know a big bang.
> **GOLDIE:** *(grinning)* You'll know.
**[She pushes the plunger. Nothing. Then the ridge lifts, a metre, all of it, and settles. The sound
arrives a half-second late and takes everything with it. The audio mix drops to a long ringing. Dust
blots out the sun. A slow rain of pebbles. Crows from three valleys rise at once. In the silence, a
smoking, perfect tunnel mouth.]**
**[Everyone slowly sits up. Nobody can hear. GOLDIE, ears ringing worse than anyone's, looks at the
tunnel, and says, very quietly:]**
> **GOLDIE:** ...That was a big bang.
**[`bang_feelings`: the tunnel mouth is twice the planned size and a small waterfall now exists.
WINNIE: "That waterfall wasn't in the survey." GOLDIE: "It's in mine."]**

### 6. Through (locomotive chase)
- Crote has one card left: his company engine on the toll road spur, packed with guards, to block the
  far end of the tunnel before the first train goes through (once a train passes, the right-of-way is
  established; Winnie: "Charter Article Thirty-One. *Nobody* reads Thirty-One.").
- **Nell** drives the borrowed tank engine through the smoking tunnel with Cash on the tender, Goldie
  lobbing short-fuse sticks at pursuing handcars, Winnie calling distances, Rufus on the brake (badly; he
  is fine). Crote's engine runs parallel on the toll spur for 2 km; guards jump between engines; Cash
  fights on the tender and the coal bunker. End: Nell races Crote's engine to the points at Coalbrook
  and wins by a length. Crote's engine runs into his own toll gate.
> **NELL:** *(at full regulator, screaming with joy)* Three minutes FIFTY! THREE FIFTY! I SAID WE COULD
> DO THREE FIFTY!

### 7. Coalbrook
**[The engine rolls into Coalbrook. Miners and their families line the track with lamps. IDA CUTLER
climbs onto the footplate and shakes Nell's hand.]**

Nell's tie-off. WINNIE turns to her on the footplate.
- `[CHAIRMAN+]` / `[COUSIN]` / `[HORSE]` / `[PEOPLE]`:
> **WINNIE:** The H.T. has refused you four times under four names. I've read the files. *(she holds out
> a fifth application, completed, signed by the Chair)* "No women on the footplate" has been struck from
> the rules. By me. This morning.
> **NELL:** *(not taking it)* Don't.
> **WINNIE:** Don't?
> **NELL:** I don't want to be given one. *(beat)* I want to steal one.
- `[CHAIRMAN-]` / `[WALKOUT±]`: **WINNIE:** "Nobody will ever give you an engine, Nell. Not him, not
  Father." **NELL:** "Good. I want to steal one."

```choice
id: ep_one_big_bang.nells_engine
prompt: "NELL: I want to steal one."
witnesses: [chr_nell, chr_goldie, chr_rufus]
options:
  - key: a
    label: "Steal this one."
    tag: rough
    line: "CASH: (patting the boiler) Steal this one."
    reply:
      - "WINNIE: (immediately) I'll report it stolen to the Board in a week. They won't read it until spring."
      - "NELL: (both hands on the regulator, very quietly) She's mine."
      - "GOLDIE: (loud) WHAT'S HER NAME?"
      - "NELL: (after a long time) Three Fifty."
    effects: {loyalty: {chr_nell: 3}, honor: -1, flags_set: [nell_stole_three_fifty, amends_nell]}
  - key: b
    label: "Take the job. Then steal one."
    tag: half_truth
    line: "CASH: Take the job. Then steal the best one from the inside."
    reply:
      - "NELL: (taking the application, slowly, as if it might go off) ...That's a long con."
      - "CASH: Pratt would be proud."
      - "NELL: Pratt would get the forms wrong. (signing it) First woman driver on the H.T. (beat) I'm still timing everybody."
    effects: {loyalty: {chr_nell: 2}, flags_set: [nell_driver_ht]}
    condition: "ending != 'walk_out_ledger' && ending != 'walk_out_bleak'"
  - key: c
    label: "She already did."
    line: "CASH: She already did. Look at her."
    reply:
      - "NELL: (looking down at her hands on the regulator, the engine she drove through a mountain) ...Huh."
      - "IDA: (handing her a miner's lamp) Coalbrook says it's yours, driver. We'll fight anybody who says it isn't."
    effects: {loyalty: {chr_nell: 2}, trust: 2, flags_set: [nell_coalbrook_engine]}
```

**Goldie's tie-off** (at the trackside, deafened, shouting happily):
- If `bang_chemist`, or in `[COUSIN]` / `[PEOPLE]` / `[CHAIRMAN+]`: **WINNIE:** "Miss Pike. The Grand
  Terminus Polytechnic has a chair in applied chemistry. I'm on the board. I've already outvoted
  everybody." **GOLDIE:** "A CHAIR? Do you know how much NITROGLYCERIN—" **WINNIE:** "Yes." **GOLDIE:** *(quietly)*
  "...Will they let me blow things up?" **WINNIE:** "Small things. On Tuesdays." **GOLDIE:** "I'll take
  Tuesdays."
- Otherwise: **GOLDIE:** "I'm staying with the gang. Somebody's got to make the big bangs. *(beat)* But I'm
  writing my recipes down. Properly. Labels on everything. Nobody's losing fingers learning it my way."
- **Rufus's tie-off:** at the end, the clover blows out of his hand into the new tunnel. He watches it go.
  **RUFUS:** "...Good. Let it be lucky for somebody else. I'm happier the other way." A coal tub rolls over
  his foot. He beams.
- **Mission complete.** Text: *You'll know a big bang. You knew.*

---

## Fail conditions
| Trigger | Result |
|---|---|
| Goldie downed at the blast site | Fail: "No Goldie, no bang." Restart at Objective 3. |
| The wire is cut by gunfire for more than 20 s | Fail: "That's not a big bang. That's no bang." Restart at Objective 3. |
| Rescue timer runs out with Cash in the seam | Fail: "You came in. You didn't come out." Restart at Objective 4. |
| Crote's engine reaches the Coalbrook points first | Fail: "Article Thirty-One goes to the other fellow." Restart at Objective 6. |
| Cash downed | Standard. |

## Optional and ambient lines
- **IDA** *(at Coalbrook, after)*: "First train out in two years. My mother's going to the dentist. She's been waiting for a train since the toll went up."
- **CROTE** *(arrested by Ida's miners, or fleeing on foot)*: "This is a *billing* dispute!"
- **WINNIE** *(to Cash, privately, on the footplate)*: "Father thinks the railroad is a kingdom. It's a timetable. *(beat)* It's a tunnel, too. Turns out."
- **ODETTE** *(Chairman endings, arriving by handcar, covered in rock dust)*: "Sir. The Board would like to know who authorised blowing up a mountain." **CASH:** "I did." `[CHAIRMAN+]` **ODETTE:** *(writing)* "The Chairman authorised it." `[CHAIRMAN-]` **ODETTE:** *(writing, slowly)* "The Chairman authorised it. Against his own company." *(beat)* "Noted, sir. With pleasure."
- **CANARY** *(post-mission, in Goldie's tent, on a perch)*: it has survived. Goldie has named it Firedamp.

## Cover / honor
| Event | Trust | Honor |
|---|---|---|
| Recipe: calculated / feelings / chemist | 0 / 0 / +2 | +2 / 0 / 0 |
| Gatling mule hit | | -5 |
| Rufus: cut / rescue / trust luck | +2 / +3 / 0 | +3 / +2 / -3 |
| `[CHAIRMAN-]` side with the miners against Crote | | +5 (`amends_winnie`) |
| Nell: steal / job / already did | 0 / 0 / +2 | -1 / 0 / 0 |

## Rewards
- The **Hesitation Tunnel** opens a new rail route and fast travel to Coalbrook.
- **Goldie's Labelled Recipe Book** (unlocks crafted explosives tier 3: shaped charges, a "heave" stick
  for breaching).
- **Firedamp** the canary (camp trinket: warns of gas in caves anywhere in the world).
- Nell's engine (*Three Fifty* if stolen) runs a free shuttle Coalbrook to Second Thoughts.

## Notes for builders
- The blast is the single loudest sound in the game. Mix: 0.5 s delay after the visual, then full
  ringing (high-shelf drop, tinnitus tone) for 6 s while the dialogue plays silently with subtitles.
- Rufus has scripted immunity in Objectives 3 to 4, with near-misses visible, ending when the coal tub
  hits his foot.
