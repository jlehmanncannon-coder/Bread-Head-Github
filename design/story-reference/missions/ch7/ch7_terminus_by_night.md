# ch7_terminus_by_night: Terminus by Night ★ SET PIECE (city shootout 1)

| Field | Value |
|---|---|
| Chapter | 7, mission 5 |
| Giver | none (ambush; continues directly from `ch7_mother`) |
| Start | Larkspur Crescent, outside the Harrowgate townhouse, dusk |
| Prerequisites | `ch7_mother` |
| Unlocks | `ch7_the_courthouse` (or the next mission in the final Chapter 7 order) |
| Gang present | Lettie (from the start); Hob with the horses (Beat 2); Nell, Goldie, Pip, Rufus, the Captain (Beat 3, on the tram); Hen, Deacon, Dee and Ophelia's Bottomfeeders (Beat 6, the boat). Corny with the Captain. |
| Teaches | **darkness combat** (gas cut; enemy lanterns as targets and tells), **mounted city fight**, **tram combat** (outside rail, passing-tram cover gaps, boarding a hostile car), **rooftop running fight**, **fireworks as a hazard**, **boat extraction** |
| Length | 25 to 35 minutes, six beats, checkpoint at each |
| Reason to exist | The chapter's first great city shootout. Ironside stop pretending to be police. The whole city becomes the arena, at night, lit by muzzle flash and, by the end, by the Exposition's fireworks. And one man nobody ever looks at nearly dies so that Cash doesn't. |
| Best laugh | BARTY, staggering back in Cash's clothes: "Sir. I've done it. I'm *you*. Nobody looked at me *at all*." |

## State on entry
Cover is retired; Trust and honor apply. Flags read: `trust`, `juniper_hired`, `romance_clementine`,
`revolver_*`, `heirlooms_to_pip`, `told_mother_*`, `suit_*`. Systemic: **honor +5 for each civilian
group protected** (systems' civilian-in-crossfire rule; the mission marks the groups below).

## The beats at a glance
| # | Beat | Place | Core play | Ends when |
|---|---|---|---|---|
| 1 | Lamps Out | Larkspur Crescent | darkness gunfight, two vs twelve | Hob arrives with the horses |
| 2 | The Boulevard | Crescent to the Grand Boulevard | mounted running fight among traffic | the gang boards Tram 9 |
| 3 | The Runaway | Tram 9, down the Grand Boulevard | tram combat; save the motorman; runaway | the tram passes under the Arcade Bridge |
| 4 | The Rooftops | Merchants' Quarter roofs | rooftop running fight under fireworks; the decoy | the gang reaches the Exposition yard |
| 5 | The Rehearsal | Exposition fireworks yard | fight among rocket racks and mortars | the yard gate to Tallow Basin is open |
| 6 | The Basin | Tallow Basin quays | last stand, boat extraction | the flatboat clears the quay |
| coda | Roll call | the Opera House | headcount; Barty | mission end |

## Ironside in this mission
Commanded in person by **Lieutenant Jory Flint** (introduced in `ch7_the_velvet_hand`). Voice: never
raised; he talks to his men like a foreman reading a work sheet. Ironside are lethal, disciplined,
and carry **bullseye lanterns** in Beat 1: shooting a lantern blinds its carrier for 3 s and drops a
pool of burning oil (area denial). Unit types: riflemen, shotgun "breachers", mounted men (Beat 2), a
marksman with a scoped rifle (Beat 4, on the Clock Exchange), and a "dray team" (Beats 2 and 3).

---

## Beat 1: Lamps Out

**[Larkspur Crescent. The last gas lamp dies. Dark, except for the lit windows of No. 1 behind them and
a half-moon. At both ends of the Crescent, small yellow lights bloom: bullseye lanterns, six at each
end, coming forward at a walk.]**

*(If `juniper_hired`: JUNIPER drops out of a plane tree beside them. "Grey coats both ends. Twelve.
A lieutenant with no hat, south end. A dray in Vesper Mews with more. They cut the gas at the main on
Quill Street." She's gone before Cash can thank her. Enemy markers appear on the map.)*

**[A voice from the dark, south end, conversational.]**
> **FLINT:** Evening, Harrowgate. Lovely house. Mr. Coldwell sends his regards and says it's nothing personal. It's a property matter.
> **CASH:** You're shooting at my mother's house.
> **FLINT:** Not yet. Step away from it and I won't have to.
> **LETTIE:** *(low, settling her rifle on the garden wall)* I've got the lanterns on the left.
> **CASH:** I've got the ones on the right.
> **LETTIE:** Score?
> **CASH:** Forty-one to forty.
> **LETTIE:** *(a breath)* Forty-two to forty. I'm counting the poster in Adequate.

**[An upstairs window of No. 1 opens. HONORIA, in silhouette, holding a long-barrelled rifle that
has clearly lived in a case under a bed for thirty years.]**
> **HONORIA:** Cornelius. Which ones are yours?

```choice
id: ch7_terminus_by_night.mother_window
prompt: "HONORIA: (at the window, with a rifle) Cornelius. Which ones are yours?"
witnesses: [chr_lettie]
timer_s: 6
default: a
options:
  - key: a
    label: "Get inside, Mother."
    line: "CASH: Mother. Inside. Away from the glass. Please."
    reply:
      - "HONORIA: (a beat; then, astonishingly, she does as she's told) ...You said please. (The window shuts. The lamp behind it goes out.)"
      - "GRISEWOOD: (through the letterbox) The door is barred, sir. Madam is in the cellar. Madam is extremely cross."
    effects: {flags_set: [mother_sent_inside]}
  - key: b
    label: "The ones with lanterns."
    line: "CASH: (drawing) The ones with lanterns. Not the trees. Not me."
    reply:
      - "HONORIA: (working the lever, with total calm) I was a trick shot in the second half. Between the elephant and the clowns."
      - "(A crack. A lantern at the north end bursts into flame on the cobbles. An Ironside man throws himself into a hedge.)"
      - "LETTIE: (staring up at the window) ...Your mother's on my score."
      - "HONORIA: Then I'm on it, dear. Keep up."
    effects: {flags_set: [mother_fights]}
```
- `mother_fights`: Honoria is an allied marksman at the window for Beat 1 (slow, accurate, lantern-
  only targets; she cannot be killed but can be suppressed: "Down, darling, they've found me!").

### Play
- Arena: the curved Crescent, its central railed garden (trees, a fountain, a cast-iron shelter), two
  parked carriages, front steps and area railings, and the dark. Ironside advance from both ends in
  pairs, lantern-carrier and shooter. Muzzle flashes light the street for a frame; FOCUS in darkness
  shows lantern beams as lines.
- Civilian group A: **the lamplighter, CUTHBERT LUSK** (trapped up his ladder at the south end). Protect him (honor +5).
- Ends when six lanterns are down and Flint orders the fallback, or after 4 minutes, whichever first.

### Callouts, Beat 1
**Ironside:**
- "Lanterns up. Walk it in."
- "Two by the fountain."
- "He's on the steps. Flush the steps."
- "Lantern's hit— I can't see, I can't—"
- "Woman on the wall. Rifle."
- *(if `mother_fights`)* "Window! Upstairs window! There's a— is that an *old lady*?"
- **FLINT:** "Steady. They're two. We're twelve. Do the arithmetic." / "Mind the house. Coldwell wants it standing. It's in the valuation." / "Fall back to the mews. Let them come to us."

**Cash:**
- "Lantern, left!" / "Fountain, two!" / "Shelter, behind the shelter!" / "Moving. Cover me." / "Stay down, Grisewood."
- *(shooting a lantern)* "Lights out." / "That was a good lamp. Twelve dollars."

**Lettie:**
- "Got him." / "Forty-three." / "Your left, Cash, your *other* left—" / "Reloading. Don't be clever." / "Hedge. He's in the hedge. Everyone's in a hedge."

**CUTHBERT LUSK, the lamplighter (civilian):** "I only *light* them! I don't know who puts them *out*!" / *(when rescued)* "God bless you, sir. Do you need a ladder?"

**[The Ironside fall back toward Vesper Mews. Hoofbeats from the north end, fast: HOB on Turnip,
leading BISCUIT and LETTIE's horse, coming down the Crescent at a gallop without a lantern, guided by
nothing at all.]**
> **HOB:** Evening, friends. Biscuit heard shooting. Wouldn't stay in.
> **CASH:** *(swinging up)* Where's everyone else?
> **HOB:** Nell's got a plan. *(beat)* It's got a tram in it.

---

## Beat 2: The Boulevard

**[Objective: **Ride to the Grand Boulevard. Meet Nell at the Courthouse halt.** Four streets, at a
gallop, through evening traffic: cabs, a brewer's dray, a hearse (empty, the driver very alarmed), a
cyclist on a high-wheeler. Ironside follow mounted and cut across from side streets.]**

### Play
- Mounted running fight. Ironside riders (4, then 4 more) come in from side streets; the **dray team**
  (a brewery dray with three riflemen behind barrels) tries to cut the Boulevard junction.
- **Traffic is cover and hazard.** Cabs swerve; horses rear; a hit cab horse panics and blocks a lane.
  Civilian group B: **the cab rank at Lamplighter Square** (protect: no cab horse or driver hit; honor +5).
- Shooting the dray's barrels floods the street with beer: Ironside horses slip. (Goldie, later, on
  hearing: "You wasted *beer*?")
- At the Boulevard, the horses can't follow onto a tram. Hob takes them by the back streets.

### Callouts, Beat 2
**Ironside:** "Riders, left flank! Cut him off at the square!" / "Dray's in position. Block the junction." / "Don't hit the cabs, Coldwell pays for the cabs." / "He's riding a *gold* horse. How do you lose a gold horse?" / "Barrels— they've hit the barrels— *whoa*—"
**Cash:** "Square ahead! Through the cabs!" / "Dray, right side, behind the barrels!" / "Hob, take the alley!" / *(to Biscuit)* "Allez, ma belle. Allez."
**Lettie:** "Two riders behind!" / "I can't shoot from a horse and read at the same time. Pick one, I said."
**Hob:** "Easy, friend. Easy. They're not after you, they're after him." / *(handing over at the Boulevard)* "She'll be at the Basin. I'll have her there. Go."
**Cabbies:** "Oi! This is a cab rank!" / "I've had a fare sick in here, I don't need *this*!"
**High-wheeler cyclist:** "I'M ALL RIGHT! I'M FINE! I'M UP HIGH!"

**[The Courthouse halt. A maroon-and-gilt electric tram, Number 9, its trolley pole sparking on the
wire, is pulling away from the stop with no passengers but NELL at the controls on the front platform,
the CAPTAIN, GOLDIE, PIP, RUFUS and CORNY crowded behind her, and CONDUCTOR OSGOOD PELL on the rear
platform shouting at all of them. The motorman, ABNER QUIST, sixty, in uniform, is standing next to
Nell holding his own cap, bewildered.]**
> **NELL:** *(over the hum)* Get on! It doesn't wait! I've wanted to say that my whole life!
> **PELL:** *(to Cash, as he leaps onto the rear platform)* Nickel.
> **CASH:** *(paying it, mid-air)* Nickel.
> **PELL:** *(punching the ticket)* Thank you. *(to the world)* This is a *municipal vehicle*!

---

## Beat 3: The Runaway

**[Tram 9 runs east along the Grand Boulevard, gaining speed. The Boulevard falls gently for two miles
toward the Exposition grounds and the river. Gas lamps here are lit. The great dome of the Palace of
Progress glows at the far end. Ironside riders keep pace in the side lanes.]**

### Play: phase A, the run
- Positions: the **rear platform**, the **outside rail** on both sides (free aim, exposed), the
  **interior** (cover behind seat backs, windows break), and the **front platform** (Nell, Abner).
  The player moves between them freely; switching sides through the interior takes 2 s.
- **Tram 12 on the opposite line**: Ironside have commandeered a westbound car. It passes three times.
  Each pass is a **3-second cover gap**: both trams' windows line up and both sides fire point-blank.
  Duck, or shoot first.
- **Overhead wire**: every hit on the trolley pole can jump it off the wire. When it jumps, the tram goes
  dark (the lights die, the motor cuts, it coasts). Nell's prompt: "Somebody put the pole back!" (the
  player or Pip does it from the roof with the pole rope, under fire).

### Play: phase B, the boarding and the choice
**[At the Clock Exchange halt, four Ironside men jump aboard the front platform from the dray, which has
raced ahead. They put a pistol to ABNER QUIST's head and NELL's, take the controller handle, smash it,
and cut the brake chain with a hatchet. The tram lurches forward and does not stop. It begins to run
away down the long hill.]**

> **IRONSIDE BREACHER:** Brakes are off. She's yours now, rich boy. Enjoy the ride.
> **NELL:** *(wrestling the dead controller)* No brakes! No controller! *(beat, a strange calm)* Fourteen on the flat. Twenty-two downhill.
> **CAPTAIN:** Nell!
> **NELL:** *(watching the lamp posts flick past)* Twenty-three.
**[At the front, the Ironside men drag ABNER to the edge of the front platform. The Boulevard is
streaming past at twenty miles an hour.]**
> **IRONSIDE BREACHER:** *(shouting back down the car)* Motorman goes over the side, Harrowgate! Then the girl! Unless you come up here and stop us!

```choice
id: ch7_terminus_by_night.motorman
prompt: "IRONSIDE: Motorman goes over the side, Harrowgate! Unless you come up here and stop us!"
witnesses: [chr_captain, chr_nell, chr_goldie, chr_pip, chr_rufus, chr_corny]
timer_s: 5
default: b
options:
  - key: a
    label: "Go for the driver."
    tag: kind
    line: "CASH: (already climbing out onto the outside rail) Keep them busy. I'm going up the side."
    reply:
      - "CAPTAIN: Up the SIDE? At this speed?"
      - "CASH: It's twenty-three. It feels like a lot."
      - "NELL: (yelling after him) It IS a lot!"
    effects: {honor: 5, flags_set: [saved_motorman_route]}
    goto: rail_climb
  - key: b
    label: "Ride on."
    line: "CASH: (taking cover behind a seat) Nell, get down! Everybody down!"
    reply:
      - "(The Ironside men throw ABNER QUIST over the side. He hits a striped awning, bounces, and lands in a florist's window box, alive, among the chrysanthemums.)"
      - "ABNER: (fading behind them, sitting up in the flowers) I'm— I'm all right! Somebody tell the depot!"
      - "NELL: (from the floor) They threw a MOTORMAN off a TRAM. (beat) That's not how you treat a motorman."
    effects: {flags_set: [motorman_thrown]}
    goto: interior_push
```

**`rail_climb` (harder):** Cash goes along the **outside rail** the length of the car, hand over hand,
exposed to riders in the side lane and to Tram 12's final pass (scripted: it passes at the halfway point).
Ironside riders target him; FOCUS is the intended tool. At the front, a close fight on the platform:
two Ironside, Abner held between them. Free Abner (`[INTERACT]` when his captor is down) and he
grabs the hand brake wheel: it's damaged, but he can slow the car by eight miles an hour.
> **ABNER:** *(hauling on the wheel)* Thirty-one years on this line and nobody's *ever* cut my chain! *(to Cash)* Thank you, sir! *(to the tram, tenderly)* Steady, old girl. Steady.
Result: the tram reaches the Arcade Bridge at 18 mph: the bail-out is safe.

**`interior_push` (easier):** the gang push forward through the car from seat to seat against the four
Ironside on the front platform; normal cover fight. Result: the tram reaches the Arcade Bridge at 26 mph:
the bail-out costs health for everyone (scripted stumble, no deaths).

### Play: phase C, the Arcade Bridge
- The Boulevard dips under the **Arcade Bridge**, a glass-roofed footbridge between the two halves of the
  Merchants' Quarter covered market, low enough to touch from a tram roof. Objective: **Get everyone onto
  the bridge.** The player climbs to the tram roof; Pip, Rufus, Goldie, Corny, the Captain go up the
  pole-rope ladder; Nell refuses to leave until the last second ("I'm *driving*!" "It's not *driving*,
  Nell, it's *falling*!"). One timed jump.
- [HABIT CHECK: boost each person up with a little bow, the Captain first, "after you" / shove everyone up the rope in whatever order they're standing | refined: the bail-out window is 1.5 s tighter; the CAPTAIN, hoisted first, looks down at him: "...Thank you, Cornelius." (first time she uses the name kindly) / rough: everyone makes it with time to spare; Rufus goes up upside down; GOLDIE: "Rude! Efficient! Rude!"]
- **Pell** stays on the rear platform with his ticket punch. "I am not abandoning a municipal vehicle!"
  Cash must grab him (prompt) or he goes with the tram (he survives; he is found in the epilogue "still
  on it, sir, in a sense"). Civilian group C: **Pell and Abner** (if both saved, honor +5).

**[The gang tumble onto the glass roof of the Arcade Bridge. Below them, empty, lights blazing, bell
ringing by itself, Tram 9 runs on down the last mile of the Grand Boulevard toward the Exposition
grounds at the bottom of the hill, where, behind a fence, the Exposition pyrotechnicians are setting up
for tonight's rehearsal of the Grand Opening fireworks.]**

> **PIP:** *(watching it go)* Where's it going?
> **NELL:** *(heartbroken)* Twenty-six. She was doing twenty-six.
> **GOLDIE:** *(squinting at the far end of the Boulevard, then lighting up like a child at Christmas)* Oh. Oh, it's going into the *fireworks*.

**[Far off: the tram hits the fence. A pause. Then the entire southern sky goes up: rockets, wheels,
mortars, a hundred shells at once, gold and maroon and white, the Exposition's entire Grand Opening in a
single unplanned minute and then, for the rest of the mission, a steady, chaotic, fizzing, banging
bombardment as rack after rack catches.]**

> **GOLDIE:** *(tears in her eyes)* *That's* a big bang.

---

## Beat 4: The Rooftops

**[The rooftops of the Merchants' Quarter, lit in bursts of colour. Slate, lead, chimney stacks, laundry
lines, skylights, a pigeon loft. The route runs south over a dozen blocks toward the Exposition yard and
the river. Ironside are already on the roofs; more come up the fire escapes.]**

### Play
- **Rooftop running fight.** Routes branch and rejoin: the high route (ridges, narrow, fast, exposed),
  the low route (gutters, laundry lines, skylights to drop through and come back up), the pigeon loft
  (cover; the pigeons go up when anyone enters, revealing position).
- **The marksman**: an Ironside sharpshooter on the clock tower of the Clock Exchange. A glint when he
  aims. Lettie counter-snipes if the player marks him (spot prompt); otherwise the player must close in
  or use chimneys to break his line.
- **Fireworks as hazard and light**: stray rockets skitter across the roofs (damage, knockdown). Bursts
  light the roofs for a second: enemies are visible, but so are you. FOCUS during a burst is the
  intended "money shot" moment.
- **Laundry lines**: slide across streets on a line hanging from the gun belt (traversal prompt).
- Civilian group D: **the pigeon fancier, ELMER TOOP**, on his roof, who will not leave his birds (protect: honor +5).

### The decoy
**[Midway, at the widest street crossing (a jump the gang can't all make under the marksman's fire),
Ironside close in from three sides. Then, two roofs to the north, a figure stands up against a burst of
gold: tall, hat, a long moth-eaten trail coat, a revolver. Cash's silhouette, Cash's coat. The figure
fires once into the air and runs north, away from the river, toward the Cathedral of St. Ignace.]**

> **IRONSIDE:** *(on every roof)* There he is! North! He's running north!
> **FLINT:** *(somewhere)* All teams. North. That's him. *(beat)* That's his coat.
**[Every Ironside man on the roofs turns and goes after the figure. The marksman swings north. The way
south is suddenly, impossibly, clear.]**
> **LETTIE:** *(lowering her rifle)* Who's that?
> **CASH:** *(already moving)* No idea. Luck.
> **RUFUS:** That's usually *me*.
> **CAPTAIN:** Don't look a gift horse in the mouth, children. *Move.*
*(Nobody looks back. That's the point. The player can look back: through a scope, in a burst of white
light, the figure in Cash's coat is seen falling onto a roof, getting up, and running on. Nothing
prompts this. Most players won't see it.)*

*(If `romance_clementine`: before the decoy, LADY CLEMENTINE ASHBURY appears on a chimney stack, rifle
across her knees, and shoots the Ironside man about to jump Cash. "Hello, Cornelius. I'm not helping.
I simply won't have anyone else collecting you." Then she's gone across the roofs, toward the north,
toward the shooting. She is there when Barty falls; see coda.)*

### Callouts, Beat 4
**Ironside:** "Roof, north side, by the chimneys!" / "He's on the laundry line!" / "Rocket— get *down*—" / "Can't see in this, it's all *colours*!" / "Tower's got him. Tower, take the shot." / **MARKSMAN** (only if the player gets close): "Hold still. Hold still. Hold— damn fireworks."
**Cash:** "Clock tower! Marksman, the tower!" / "Lettie, the glint!" / "Line across. One at a time." / "Pip, *stay low*." / "Through the skylight! Come up the other side!"
**Lettie:** "I see him. Give me a burst." *(waits for a firework)* "...There." / "Forty-four. Don't argue, I'll be dead."
**Captain:** "Children, count off! *Count off!*" (gang members bark their names; any missing name is a down-ally cue) / "Step Twelve does *not* include anybody falling off a roof!"
**Goldie:** "Rocket coming! Lovely one! *Duck!*" / "That's a peony shell! Did everyone see the peony?" / "I can't throw anything. I *want* to throw something."
**Pip:** "Cash! I've got your dad's watch! It says nine twenty!" *(if `heirlooms_to_pip`)* / "I'm not scared! I'm *a bit* scared!"
**Rufus:** "Hit by a firework. Not a mean firework. It was on its way somewhere." / "Pigeon on my head. Pigeon on my head! It's fine, it's resting."
**Corny:** "Agency rooftop protocol is to go *round*! Nobody listens to protocol!"
**Nell:** "I want to go back for the tram." **Everyone:** "NO."
**ELMER TOOP, pigeon fancier (civilian):** "Not the loft! They're *racing* birds! They're *resting*!" / *(if protected)* "Bless you, sir. Take a pigeon. Take two. They always come home." (Reward: **homing pigeon**, a key item that later carries a message to the Opera House.)

---

## Beat 5: The Rehearsal

**[The Exposition yard behind the Palace of Progress, by the river: an open field of rocket racks,
mortar tubes in sandbagged rows, Catherine-wheel frames, crates stencilled DANGER: PYROTECHNIC.
Tram 9 is lying on its side in the middle of it, bell still ringing. Half the racks have fired. The
other half are smouldering. Ironside are holding the yard gate to the river path, which is the only way
to the Basin.]**

**[In the middle of it all, behind a sandbag wall with a clipboard and a silver stopwatch, stands LUCIUS
BELLWEATHER, Master of Pyrotechnics to the Exposition, in a long coat with singed tails.]**
> **BELLWEATHER:** *(to nobody, to everybody)* That was *Thursday*! That was the *Grand Opening*! Eleven months! It was timed to *music*!
> **GOLDIE:** *(reverently)* Sir, that was the most beautiful thing I've ever seen.
> **BELLWEATHER:** *(looking at her properly for the first time)* ...Was it?
> **GOLDIE:** The peony. *The peony.*
> **BELLWEATHER:** *(lower lip trembling)* Nobody ever notices the peony.

### Play
- Fight across the yard to the gate. **Mortars** fire on their own every 20 to 30 s from smouldering
  rows (telegraphed by a fuse hiss and a red glow): area damage. **Rocket racks** can be shot to fire
  horizontally across the yard (they hit whatever is down-range, Ironside or you). **Catherine wheels**
  spin loose and roll.
- Goldie is finally allowed to throw something: she uses Bellweather's spare mortar shells, by hand.

```choice
id: ch7_terminus_by_night.finale
prompt: "BELLWEATHER: The finale rack. Forty shells. If it goes, nobody in this yard will see a thing for a minute. Including them."
witnesses: [chr_captain, chr_goldie, chr_lettie, chr_pip]
options:
  - key: a
    label: "Light the finale."
    line: "CASH: Light it."
    reply:
      - "BELLWEATHER: (a long, broken look; then he strikes the portfire) For the peony."
      - "(The finale rack goes up. White. Total. The Ironside at the gate are blinded. The gang walk through them.)"
      - "GOLDIE: (as they go, tearful, to Bellweather) I'll never forget it. Not ever."
      - "BELLWEATHER: (watching his last eleven months burn) Nor will I, madam."
    effects: {flags_set: [finale_fired_early]}
  - key: b
    label: "Save it. Fight through."
    line: "CASH: No. Keep it. You'll want something for the real night."
    reply:
      - "BELLWEATHER: (clutching his clipboard) ...Thank you, sir. You have no idea what— thank you."
      - "CAPTAIN: (checking her loads) Then we do it the hard way. Lettie, the gate. Goldie, the left. Everybody else, behind Goldie, because God help them."
    effects: {honor: 2, flags_set: [finale_saved]}
```
- `finale_fired_early`: the gate fight is a 20-second walk-through with blinded enemies. The *Clarion*
  next day: "EXPOSITION FIREWORKS GO OFF THREE DAYS EARLY; MASTER PYROTECHNICIAN 'AT PEACE'".
- `finale_saved`: a full fight at the gate (six Ironside behind a sandbag wall, flanking through the
  Catherine-wheel frames). Bellweather fires the finale at the real opening; other writers may use this
  in `ch7_roll_call` (fireworks over the Palace as the engine comes through the wall).

### Callouts, Beat 5
**Ironside:** "Hold the gate. Nobody through." / "Mortar! *Mortar!*" / "Something's spinning at me— what is that—" / "Lieutenant's gone north after the coat! Who's in charge?" "*You* are." "Oh, no."
**Cash:** "Mortars, right row, they're cooking!" / "Shoot the rack! Fire it at them!" / "Wheel loose, *jump*!" / "Gate, Lettie, gate!"
**Goldie:** *(throwing a shell by hand)* "Little stick for the lock, big stick for the feelings, *shell* for the *gentlemen*!" / "That's not a big bang! *This* is a big— oh, no, that one was."
**Bellweather (civilian group E; protect: honor +5):** "Not the chrysanthemum shells! They're *for the Board*!" / "Stand *clear* of the twelve-inch!" / "I'm timing this. I can't help it. One minute four."

---

## Beat 6: The Basin

**[Out of the gate, down the river path, along the embankment into Tallow Basin. The fireworks are
behind them now, reflected in the water. At the end of the main quay, a long flatboat, poled by OPHELIA
GRISTLE, with HEN in the bow with her rifle, DEACON propped on a crate with a shotgun across his knees,
DEE at the tiller with another shotgun, and HOB on the quay holding BISCUIT, who refuses to get on a
boat.]**

> **OPHELIA:** *(shouting across the water)* You're late, rich boy! The tide's not! Get on or swim!
**[Behind the gang, at the far end of the quay, hoofbeats and lanterns: Flint's men, back from the
north, furious, twenty of them. And FLINT, hatless, walking, as if there's no hurry.]**

### Play: the last stand
- Objective: **Get everyone aboard.** Gang members run the length of the quay (one at a time, on
  Cash's cover) while Cash and Lettie hold behind bollards, crates and a parked steam crane. Hen,
  Deacon and Dee fire from the boat. The Bottomfeeders' skiffs come in from the side channels and
  rake the quay.
- **Biscuit won't board.** Hob: "She won't, friend. She won't for me." Cash, in French, quietly, under
  fire: "Ma chère. S'il te plaît." She boards. (Scripted.)
- The **steam crane** can be released (interact) to swing its load (a pallet of coal sacks) into the
  Ironside advance: one use.
- When everyone is aboard, Cash jumps last. Ophelia poles off. Flint reaches the quay edge as the
  boat clears twenty metres.

**[FLINT stands at the end of the quay. His men level rifles at the boat. FLINT raises a hand: hold. On
the quay beside him, a NEWSBOY has stopped to stare at the fireworks: TOBY MAPES, with his stack of
papers. Flint looks at the boy, then at the boat, and lowers his hand.]**
> **FLINT:** *(not shouting; it carries over the water)* Not here. Too many papers. *(beat)* Union Terminal, Harrowgate. You'll have to come through it sooner or later. Everyone does.
> **CASH:** *(at the stern)* I'll buy a ticket.
> **FLINT:** *(turning away)* You'll need one.

### Callouts, Beat 6
**Ironside:** "Quay! They're at the boats!" / "Crane— the crane's moving—" / "Skiffs in the channel! Swamp rats!" / "Hold fire. Lieutenant says hold."
**Cash:** "Go! Pip first! Then Rufus! *Run!*" / "I've got you! Go!" / "Crane— *heads*!" / "Biscuit. Biscuit, *now*."
**Hen:** "Twenty. Lanterns. One lieutenant. No hat. Not hurrying." / "Got him. Next."
**Deacon:** *(firing from the crate, slow, steady)* "That reminds me of a man I knew. Held a quay with a scattergun. *(fires)* It was me. Yesterday. Practising."
**Dee:** "Get on the boat! There's stew! It's a *different stew*!" **RUFUS:** *(running)* "Is it?" **DEE:** "*NO!*"
**Ophelia:** "Out here the gators got a union, grey coats! So does the canal!" / "Push off! Push *off*!"
**Bottomfeeders:** "Swamp's open! Swamp's *always* open!"

---

## Coda: Roll call

**[The Opera House, an hour later. The stage, lit by the footlights. The gang sprawled over the painted
flats: bandaged, singed, filthy, alive. DEE ladles stew. The TWINS, who stayed with the flatboat,
are already tuning. HONORIA's flag decides one line: if `mother_fights`, a note arrives by Grisewood:
"Four lanterns. Tell Miss Crane she owes me a hat band." LETTIE, reading it: "...I like your mother."]**

> **CAPTAIN:** *(standing on a crate)* Count off.
> **GANG:** *(one by one)* Lettie. Hob. Dee. Pip. Goldie. Nell. Rufus. Hen. Deacon. Corny. Pratt. Amos. Absalom. Wick.
> **WICK:** I'm here. I knew your father.
> **CAPTAIN:** *(counting on her fingers, twice)* That's everybody.
> **CASH:** Everybody.

**[The stage door bangs. A figure stumbles in out of the dark: tall, hat with two holes through the
crown, a long, moth-eaten trail coat, a revolver in a holster that's on the wrong side. One arm in a
sling made from his own tie. Smoke-black. Beaming. It's AGENT BARTY FINCH, in Cash's old coat.]**

> **BARTY:** Sir. *(swaying)* Sir. I've done it. I'm *you*. *(beat)* Nobody looked at me *at all*.

**[Silence. Everyone looks at Barty. It's the first time anyone has. CASH stands up slowly.]**
> **CASH:** That was you. North. On the roofs.
> **BARTY:** Two hours, sir. Forty men. They chased me to the Cathedral and round it twice and up the bell tower and down the other side. *(holding up his hat, admiring the holes)* They called me Harrowgate the whole way. Nobody's ever called me anything the whole way.
> **CASH:** You could have been killed.
> **BARTY:** *(simply)* Yes, sir. That was rather the point of being you. *(beat)* Agent's Handbook, rule one. The client is never to be harmed, embarrassed, or late. *(He sits down very suddenly on the stage.)* I'm going to sit down. I'm not napping. I'm sitting vigilantly.
*(If `romance_clementine`: CLEMENTINE steps in behind him, rifle on her shoulder. "He fell off the bell
tower. I caught him. Don't make a thing of it. He was wearing your coat; I thought it was you, and then I
thought, no, this one's *brave*.")*

**[DEE puts a bowl of stew in Barty's good hand. PIP takes off the watch (if `heirlooms_to_pip`) and,
after a moment's thought, doesn't give it to him, but holds it out so he can see the time. HOB finds a
blanket. Nobody knows quite what to do with a Plunkett agent who's bleeding on their stage on their
behalf.]**

> **CASH:** *(sitting down next to him)* Keep the coat.
> **BARTY:** Sir, I couldn't—
> **CASH:** It's a terrible coat. It's the best-fitting thing you've worn.
> **BARTY:** *(very small)* ...It is, isn't it.

**[WREN appears in the wings, bowler in hand, at exactly the moment everyone would expect.]**
> **WREN:** Agent Finch has been absent from the agency's nine o'clock roll since nine o'clock. *(beat)* Nobody noticed. *(He looks at Barty, and for once in the game his composure visibly costs him something.)* I noticed at ten. I'm ashamed of the hour.
> **BARTY:** It's all right, sir. Nobody ever looks at me. That's why it worked.
> **WREN:** *(quietly)* We'll look now, Bartholomew.

```choice
id: ch7_terminus_by_night.count
prompt: "CAPTAIN: (looking at Barty, then at the gang) Count off again."
witnesses: [chr_captain, chr_lettie, chr_hob, chr_dee, chr_pip, chr_goldie, chr_nell, chr_rufus, chr_hen, chr_deacon, chr_corny, chr_pratt, chr_amos, chr_absalom, chr_wick]
options:
  - key: a
    label: "Count Barty in."
    tag: kind
    line: "CASH: Lettie. Hob. Dee. Pip. (He goes right round the gang. At the end:) Barty."
    reply:
      - "BARTY: (startled) ...Present."
      - "CAPTAIN: (after a moment) Step Twelve, part four. We count everybody. Every time. (beat) Even the polite ones."
      - "GANG: (not flatly at all) Step Twelve, part four."
    effects: {trust: 3, honor: 3, flags_set: [barty_counted]}
  - key: b
    label: "Thank him properly."
    tag: refined
    line: "CASH: (standing, and bowing to Barty, from the waist, as he was taught) Agent Finch. Thank you."
    reply:
      - "BARTY: (overwhelmed) Sir. Sir, please don't look at me directly, it— (beat) No. Actually. Do. You can look."
      - "WREN: (writing in his notebook, not looking up, voice unsteady) 'Agent Finch. Commended.' First time in the file."
    effects: {honor: 2, flags_set: [barty_thanked]}
```

**[The TWINS start the next verse of the Ballad, quietly. It's about a man in a borrowed coat on a bell
tower. It doesn't scan. Nobody minds. Fade on BARTY, asleep sitting up, holding his stew, in Cash's
coat, with WREN standing beside him, not sleeping, for the rest of the night.]**

**Mission complete.**

---

## Fail conditions
- Cash downed (checkpoint at the start of each beat).
- Any gang member downed and not revived within 30 s (revive prompt; standard ally rules).
- Killing a civilian (Beat 1 lamplighter, Beat 2 cabbies, Beat 3 Pell/Abner, Beat 4 pigeon fancier,
  Beat 5 Bellweather): mission fail ("*Ironside shoot civilians. You don't.*").
- Falling from a roof (Beat 4) or into the Basin without a boat nearby: checkpoint.
- Abner and Pell are not fail conditions in the `motorman_thrown` branch; they survive off-screen.

## Optional and ambient lines
- **CITY CIVILIANS** (systemic panic, Grand Terminus set): "Is it the Exposition? Is it *starting*?" / "That's a *tram*! That tram's got *nobody driving it*!" / "Somebody fetch a constable!" "There's a constable! He's hiding too!"
- **CONSTABLE** (Grand Terminus Constabulary, ambient, from a doorway): "Not my district, not my district, *not* my district."
- **TOBY MAPES** (newsboy, the morning after, outside the Opera House; plays on next hub visit): "*CLARION!* EXPOSITION FIREWORKS IN SURPRISE PREVIEW! RUNAWAY TRAM 'NOT A METAPHOR', SAYS DEPOT! HEIR SEEN ON CATHEDRAL ROOF! *(beat)* Also on a boat! Also on a tram! Heir sighted in *four places*! *CLARION!*"
- **PELL** (if saved, on the Arcade Bridge, punching his own ticket in shock): "Nickel. *(beat)* I don't know why I did that."
- **ABNER QUIST** (if saved, epilogue hook): he names his next tram "Calloway". The depot paints it out. He paints it back.

## Cover / honor
Cover is retired; Trust replaces it.

| Event | Trust | Honor |
|---|---|---|
| Civilian groups protected (A lamplighter, B cab rank, C Pell and Abner, D pigeon fancier, E Bellweather) | | +5 each (systemic), max +25 |
| Motorman: go for the driver / ride on | | +5 / 0 |
| Finale: light it / save it | | 0 / +2 |
| Coda: count Barty in / thank him | +3 / 0 | +3 / +2 |

## Rewards
- Key item: **homing pigeon** (if the pigeon fancier was protected).
- Collectible: **Tram 9 destination blind** ("EXPOSITION. ALL CHANGE.").
- Collectible: **Clarion** front page, "HEIR SIGHTED IN FOUR PLACES".
- Weapon unlock: **Honoria's rifle** (if `mother_fights`): a long-barrelled circus trick-shot rifle,
  delivered to the Opera House by Grisewood the next morning with a note: "*I won't be needing it. I have
  you.*" Gunplay agent to stat (historical basis: a long-barrelled exhibition rifle of the 1850s).
- `barty_counted` / `barty_thanked`: Barty is an ally at `ch7_roll_call` (other writers: he's the one
  who opens the Palace side door from inside, in the coat).

## Notes for builders
- **One streaming cell per beat**, preloaded in order; Beat 3's Boulevard and Beat 4's roofs overlap
  the same city blocks seen from street and roof level. Build the Boulevard so the runaway's camera can
  see the Exposition yard glow from the Courthouse halt onward.
- **Fireworks persist from Beat 3's crash to the end of Beat 6** as a sky-wide light source with random
  bursts. These are the mission's lighting rig: every burst is a one-frame key light. Enemies and player
  both become visible.
- **Ironside never fire on Plunkett agents or on Barty-as-Cash in sight of the player.** The decoy
  works because Barty is seen in silhouette only. Do not show Barty's face until the coda.
- **Callouts are positional.** Every Ironside callout above names a place the player can see. The
  audio system should pick from the beat's list by proximity and line-of-sight. Gang callouts should
  favour naming the threat and its place ("Mortars, right row") over reactions.
- **Flint survives** in every branch and commands at `ch7_union_terminal` (owned by another writer).
  His last line here sets it up.
- Joke continuity: Nell's "twenty-five" (from `ch7_the_big_city`) pays off in Beat 3 at twenty-six.
  Lettie's score reaches forty-four. Goldie's "big bang" gag (characters.md) pays off as the fireworks.
