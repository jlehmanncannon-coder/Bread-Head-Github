# ch7_through_the_wall: Through the Wall

| Field | Value |
|---|---|
| Chapter | 7, mission 8 of 10 in plot.md order |
| Giver | Nell |
| Start | Aboard the *Iron Sovereign*, leaving Heritage Hall, Union Terminal, 5:20 PM |
| Prerequisites | `ch7_union_terminal` (plays straight on) |
| Unlocks | `ch7_roll_call` (plays straight on) |
| Aboard | Nell (driving), Cash, Goldie, Lettie and the Captain (both freed in `ch7_union_terminal`), Curator Vole if `vole_aboard`. On horseback alongside where the line allows: Hob, Hen, Pip (doubled up behind Hob), Dee (on Mrs. Doyle, pulling nothing, furious about it). Corny and Pratt ride with the Plunkett carriage column. |
| Teaches / showcases | **train chase** on a city line, **train-to-train combat** (boarding a pursuing engine and throwing its reverser), street running with civilian traffic, an elevated line, a swing bridge, and a locomotive through a wall |
| Length | 15 to 20 minutes |
| Reason to exist | Nell's whole arc in ten minutes. Cash on the engine he drove at nine, being driven by someone who earned it. And the most direct possible route to the Convention floor. |
| Best laugh | Nell, aiming at a wall: "Someday, I said. Someday." |

## The Exhibition Line (route, 6.4 km)
| # | Section | Length | Threat | Speed |
|---|---|---|---|---|
| 1 | Union freight yards | 1.2 km | two Ironside switching engines on parallel tracks | 8 to 12 m/s |
| 2 | Commerce Street (street running) | 0.9 km | carriages, a brewer's dray on the rails, Ironside riders | 6 m/s (max for the street) |
| 3 | Grand Boulevard elevated | 1.6 km | Ironside steam inspection car with a crank gun; riders below | 16 m/s |
| 4 | Delta swing bridge | 0.3 km | the bridge is swinging open | 14 m/s |
| 5 | Exposition grounds | 1.8 km | the closed gate, an Ironside flatcar barricade, commissionaires | 12 m/s |
| 6 | The Palace of Progress | 0.6 km spur | the east wall | as much as Nell dares |

---

## Opening (cutscene, in the cab)

**[The *Iron Sovereign* rolls out of the Hall into the five o'clock light. Brass everywhere. Velvet
on the fireman's seat. NELL on the driver's side, goggles up, face blazing. CASH firing coal, badly. The
cab is lined with polished walnut. On the brake stand, a small brass plate. CASH sees it and stops
shovelling.]**

**[INSERT: the plate. *PRESENTED TO MASTER CORNELIUS ON HIS NINTH BIRTHDAY, WITH THE COMPLIMENTS OF THE
BOARD.*]**

> **NELL:** *(not looking, hands on the regulator)* Shovel, Cash.
> **CASH:** *(not shovelling)* Mm.
> **NELL:** What's that? *(She looks. She reads it. Her face does three things.)* Ninth birthday.
> **CASH:** They laid a mile of temporary track round the lawn at the Hall. Round the fountain, past the roses, back to the terrace. She was too big for it. She took the curve by the roses at four miles an hour and the whole Board stood on the terrace with their watches out.
> **NELL:** You *drove* her.
> **CASH:** For an hour. In a circle.
> **NELL:** *(very quietly, with total sincerity)* I've never hated anybody as much as I hate you right now.
> **GOLDIE:** *(climbing down from the tender with a satchel)* I have! Briefly! It passed!
> **LETTIE:** *(at the window with the rifle, eyes on the yard)* Switchers. Two. Coming out of the shed on the left roads.

```choice
id: ch7_through_the_wall.plate
prompt: "NELL: (staring at the plate) Ninth birthday."
witnesses: [chr_nell, chr_goldie, chr_lettie, chr_captain]
options:
  - key: a
    label: "Give Nell the plate."
    tag: kind
    line: "(CASH takes Goldie's knife off her belt, prises the plate off the brake stand in two turns, and holds it out to Nell.) CASH: She's yours. I said so. It should say so."
    reply:
      - "NELL: (taking it; looking at it; putting it inside her shirt, over her heart, without a word)"
      - "NELL: (eventually, hoarse) I'll have it re-engraved."
      - "CASH: What'll it say?"
      - "NELL: 'Presented to Nell Barlow, with the compliments of nobody. She took it.'"
    effects: {trust: 3, loyalty: {chr_nell: 2}, flags_set: [nell_has_plate]}
  - key: b
    label: "\"It was a lonely birthday.\""
    line: "CASH: Nobody else came. Children, I mean. They didn't invite any. It was a Board meeting with a cake. I went round that lawn sixty times so I wouldn't have to go back up to the terrace."
    reply:
      - "(A silence in the cab. Even the engine seems to wait.)"
      - "CAPTAIN: (gruff, looking out at the yard) Sixty times."
      - "CASH: Sixty-one. The last one I stopped by the roses and the Board applauded the brakes."
      - "NELL: (gently, for Nell) Well. You've got a full cab now. Shovel."
    effects: {trust: 3}
  - key: c
    label: "\"You'll drive her better.\""
    line: "CASH: I drove her at four miles an hour, Nell. In a circle. You're going to drive her through a city."
    reply:
      - "NELL: (pulling her goggles down; a terrible joy) Through a city. Through a city. Somebody write that down."
      - "GOLDIE: (writing it on her arm in pencil) 'Through. A. City.'"
    effects: {loyalty: {chr_nell: 1}}
```

---

## Objectives

### 1. The freight yards: the switchers
- Two Ironside **switching engines** (tank engines, each with an armoured gondola of 5 riflemen) come out
  of the shed roads and run parallel to the *Sovereign* on the left and right tracks.
- **Train-to-train combat.** Fight from the cab, the tender and the running boards. The switchers close
  to 2 m; Ironside try to board the *Sovereign*'s tender.
- **New mechanic: throw the reverser.** Prompt on each switcher when it runs alongside: `[JUMP]` across to
  its footplate, fight the two crew (close quarters, 5 s), `[THROW REVERSER]`, `[JUMP]` back. The switcher
  reverses away into the yard, gondola and all. (Alternate solution: Lettie shoots the switcher's
  driver's hat off and he gives up; or Goldie lobs a stick into the gondola's coal and the riflemen
  bail.)
- **Signalman Torquil Hollyoak**, in the yard switch tower, sees them coming and leans out with a flag
  in each hand.
  > **HOLLYOAK:** *(a megaphone in his teeth, then in his hand)* WHICH ROAD? Commerce Street or the Coal Cut? I'm told to send you into the Coal Cut! There are forty men in the Coal Cut! I'm not *saying* that! I'm just saying it!

```choice
id: ch7_through_the_wall.route
prompt: "HOLLYOAK: Commerce Street or the Coal Cut? There are forty men in the Coal Cut!"
witnesses: [chr_nell, chr_captain, chr_lettie]
timer_s: 6
default: a
options:
  - key: a
    label: "Commerce Street."
    tag: kind
    line: "CASH: (shouting up) Commerce Street!"
    reply:
      - "NELL: Street running. Six metres a second. People. Carts. (grimly) Fine. I'll be polite."
      - "HOLLYOAK: (throwing the lever with his whole body) Commerce! God bless you, sir! Mind the brewery!"
    effects: {honor: 2, flags_set: [route_commerce]}
  - key: b
    label: "The Coal Cut."
    tag: rough
    line: "CASH: The Coal Cut. Let's meet the forty."
    reply:
      - "CAPTAIN: (cocking her revolver) That's my enforcer."
      - "LETTIE: (counting cartridges) Forty. I've got thirty-one. I'll have to be economical."
      - "HOLLYOAK: (throwing the lever, appalled) Coal Cut! (to himself) I'll write to their mothers."
    effects: {flags_set: [route_coalcut]}
```

### 2a. Commerce Street (label: `route_commerce`)
- The Exhibition Line runs down the middle of Commerce Street between the tram tracks. Max 6 m/s. The
  whistle clears most traffic. Ironside riders (8) come up the street on both sides and fire into the
  cab. Shoot them without hitting shop windows or civilians (honor per systems).
- **The brewer's dray.** A dray of beer barrels is stalled across the rails with a lame horse. The driver,
  a big woman in a leather apron, is pushing the horse by hand. Prompt: climb out onto the **pilot
  beam** (the front of the engine), and `[SHOOT]` the dray's trace chain so the horse can be led off
  (the driver leads it), then the barrels; or Nell brakes to a crawl and the *Sovereign* nudges the dray
  clear (slow; more Ironside catch up).
  > **DRAYWOMAN:** Don't you hurt my horse!
  > **CASH:** I wouldn't dream of it, madam. *(He shoots the trace chain. She leads the horse off. The engine shoulders the dray aside; barrels roll down Commerce Street.)*
  > **DRAYWOMAN:** *(watching the barrels go)* ...You owe me eleven barrels.
  > **CASH:** *(as the cab passes her)* Send the bill to the Board!
  > **DRAYWOMAN:** Which board?
  > **CASH:** *(already gone)* *Mine!*
- [HABIT CHECK: two short whistles for the Commerce Street platform halt, as you were taught on the lawn / leave the whistle | refined: Nell, as he pulls the cord: "Who taught you station whistles?" Cash: "The Board. On my birthday." Nell: "...Do it again." No other effect; rough: none]

### 2b. The Coal Cut (label: `route_coalcut`)
- A 600 m cutting under coal bunkers, 12 m deep, walls of brick. Forty Ironside on the bunker gantries
  above, firing down. No civilians. The fastest route, and the hardest fight: a gauntlet at 12 m/s.
- Goldie drops sticks onto the gantries from the tender ("Little stick, little stick, little stick").
  Lettie and the Captain fire up from the cab. A bunker chute dumps coal on the line ahead (shoot the
  chute's chain before the engine passes under, or take a coal shower: the *Sovereign* loses 4 s and
  everyone is black).
- If they take the shower:
  > **CAPTAIN:** *(spitting coal)* Now we look like railroad men.
  > **NELL:** *(black from head to foot, ecstatic)* Now we *are* railroad men.

### 3. The Grand Boulevard elevated
- The line climbs onto an iron viaduct above the Grand Boulevard (8 m up), straight and fast. The
  *Sovereign* reaches 16 m/s. Nell is crying behind her goggles from sheer happiness and says it's the
  smoke.
- **The inspection car.** From a junction behind them comes Ironside's **steam inspection car**: a fast
  single-carriage railcar with an armoured cab and a crank-handled volley gun on its roof, driven by
  **Sergeant Wade Strake**. It closes from behind and opens up on the tender.
  > **STRAKE:** *(over the noise, cranking)* Coldwell's compliments, Harrowgate! He says get off his railroad!
  > **CASH:** *(firing back from the tender)* It's not his railroad!
  > **STRAKE:** Whose is it, then?
  > **CASH:** *(a beat; ducking a volley)* ...We're discussing it at six!
- **Fight.** The player fights from the tender (coal as cover; each volley chips it away). Weak points:
  the inspection car's water tank (shoot it to slow the car), the gun's crank (shoot the crank handle
  to jam it), Strake himself (behind armour; only from above).
- **The riders below.** On the Boulevard below the viaduct, Hob, Hen and Dee race the train on horseback,
  fighting Ironside riders among the evening carriages. Short cuts show them. The player can fire down
  to help them (Hen calls targets up to Cash).
  > **HEN:** *(below, riding flat out)* Four riders. Under you. The one on the grey owes money.
  > **DEE:** *(on Mrs. Doyle, at a lumbering, unstoppable canter, swinging a ladle)* I said I'd keep up! I'M KEEPING UP!
  > **HOB:** *(standing in the stirrups, Pip behind him)* Easy, friends! Big street! Pretty lights!
  > **PIP:** Cash! I can see the Palace! It's made of *glass*!
- **Finish:** jam the gun, then Goldie throws a stick onto the inspection car's roof. Strake bails out onto
  the viaduct walkway (he's fine; he shakes his fist; he gets a final line).
  > **STRAKE:** *(on the walkway, receding)* That's railroad property!
  > **GOLDIE:** *(cheerfully)* So's the *bang*!

### 4. The Delta swing bridge
- The line crosses the river on a swing bridge. As they come round the bend, it's turning: Ironside have
  ordered the bridge-keeper to open it. The gap grows (a 25 s timer from first sight).
- Objective: stop the swing. Options the player can find:
  - Shoot the clutch cable on the bridge's machinery house (a hard shot from the moving cab; FOCUS helps).
  - Lettie can take the shot if the player calls it (`[CALL SHOT]`); she makes it on the second try.
  - Throw the brake: Nell refuses. ("We are *not* stopping. I've been stopped my whole life.")
- The bridge stops 7 degrees open. The rails don't quite meet.
  > **NELL:** *(measuring with her eye)* Ten centimetres.
  > **CAPTAIN:** Can she jump ten centimetres?
  > **NELL:** She weighs a hundred and forty tonnes, Captain. She doesn't *jump*. She *insists*.
- **The bang.** The *Sovereign* hits the misaligned joint at 14 m/s with a sound like a cathedral
  dropping a bell. Everyone in the cab leaves the floor. Everyone lands. The engine stays on the rails.
  Vole (if aboard) faints, upright, and stays upright.
  > **VOLE:** *(eyes closed, still standing)* Her bogie. Her beautiful leading bogie.
  > **NELL:** *(kissing the regulator)* Her bogie's *fine*.

### 5. The Exposition grounds
- The line runs into the Exposition grounds through avenues of pavilions, lit for the closing night: the
  Hall of Agriculture, the Pavilion of Electricity (every bulb in the Territory in one building), the
  Rotunda of Refrigeration. Crowds of fairgoers on both sides behind rope barriers, cheering because
  they think it's a parade.
- **The gate.** Iron gates across the line at the Palace avenue, closed. **Commissionaire Hezekiah Prout**
  of the Exposition, in a braided coat, stands in front of them holding up one white-gloved hand.
  > **PROUT:** *(as the engine bears down)* HALT! You do not have a PASS!
  > **CAPTAIN:** *(leaning out)* We have a pass! We have *the* pass! *(She points at Cash.)*
  > **PROUT:** *(squinting, then, faintly)* ...That *is* a pass. *(He blows his whistle and throws the gates open himself.)*
- **The barricade.** Beyond the gate, Ironside has run a flatcar loaded with sandbags across the spur.
  Twelve men behind it. Fight from the moving engine; Goldie must get onto the pilot beam to throw a
  charge under the flatcar (cover her: 20 s). BOOM. The flatcar lifts, turns over in the air, and lands
  beside the line.
  > **GOLDIE:** *(climbing back, beaming)* That's not a big bang. *(pointing ahead)* That's going to be a big bang.

**[Ahead: the Palace of Progress. A vast hall of iron and glass the size of four cathedrals, lit gold
from within, banners down its flanks: GRAND CONTINENTAL RAILWAY CONVENTION & EXPOSITION. The display
spur runs straight at its east wall: a blank brick screen with a painted mural of a locomotive
bursting out of a sunrise. On the other side of that wall, every railroad in the country is sitting
down for the roll call. The Palace's tower clock reads 5:29.]**

> **NELL:** *(very calm)* Wall.
> **CAPTAIN:** Wall.
> **GOLDIE:** *(rummaging in her satchel with tremendous happiness)* Wall!
> **VOLE:** *(if aboard)* Not the mural. Not the *mural*. It's an *allegory*.

```choice
id: ch7_through_the_wall.the_wall
prompt: "(The Palace wall, 400 metres. Goldie has a satchel. Nell has her hand on the regulator.)"
witnesses: [chr_nell, chr_goldie, chr_lettie, chr_captain]
timer_s: 8
default: b
options:
  - key: a
    label: "\"Goldie. Blow it.\""
    line: "CASH: Goldie. The wall. Biggest stick you've got."
    reply:
      - "GOLDIE: (with tears in her eyes) Thank you. Thank you. Nobody ever says biggest. (She climbs onto the pilot beam with the satchel and, as they pass the last signal post, hurls it ahead onto the spur at the foot of the wall.) STAND BACK. No. Further. Further than you think. We can't. We're on a train. THERE."
      - "(BOOM. The whole east wall of the Palace of Progress folds inward in a cloud of brick and gilt, the painted locomotive's sunrise going up in a perfect circle of light.)"
      - "GOLDIE: (softly, watching it) You'll know a big bang."
      - "LETTIE: I knew it."
      - "GOLDIE: (happiest woman alive) I know you knew it."
    effects: {loyalty: {chr_goldie: 2}, flags_set: [wall_goldie]}
  - key: b
    label: "\"Nell. Just go through.\""
    line: "CASH: Nell. Don't stop."
    reply:
      - "NELL: (turning to look at him for one whole second, at full regulator) Someday, I said. Someday."
      - "NELL: Four applications, Cash. Four names. Four letters back: 'no women on the footplate.' (She opens the regulator all the way. The Sovereign screams.) This is my fifth."
      - "GOLDIE: (hugging her satchel to her chest, delighted and betrayed) That's not MY bang! (beat) Oh, I don't mind! It's going to be SO big!"
      - "(The Iron Sovereign hits the east wall of the Palace of Progress at full regulator. The painted sunrise explodes into real dust and gold light. The wall does not so much break as get out of the way.)"
    effects: {loyalty: {chr_nell: 2}, flags_set: [wall_nell]}
```

### 6. Inside (cutscene; hands straight to `ch7_roll_call`)
**[Inside the Palace. The Convention floor: a nave of iron columns under a glass vault, with the display
locomotives of every railroad in the country lined up down both sides on short lengths of track like
saints in a cathedral, and, in the middle of the floor, the great **turntable**, 30 m across, with the
H.T.'s own display engine on it. Beyond the turntable, the dais: a long table of the Board, the
Chairman's empty seat, the roll book on a lectern. Four hundred delegates in evening dress at long
tables, all of them now standing, all of them looking at the hole in the wall.]**

**[Through the dust, with a long, long shriek of brakes, the *Iron Sovereign* slides onto the floor of the
Convention on the display spur and comes to rest, steaming, among the engines. Brick dust drifts down
like snow. Somewhere a chandelier settles. The band stops in the middle of a bar.]**

**[In the cab: NELL, hands on the regulator, shaking very slightly.]**

> **NELL:** *(barely audible)* Three minutes fifty from the bridge. *(a breath)* We can do three forty.

**[On the floor, among the delegates, MRS. CONSTANCE PLUNKETT, seventy, small, upright, in grey, lifts her
watch from her pocket and opens it. She does not look up yet.]**

**[On the dais, THADDEUS HARROWGATE rises slowly from the Acting Chairman's seat, brushing brick dust from
his sleeve.]**

> **THADDEUS:** *(to the room, smoothly)* Ladies and gentlemen. A short *technical* interruption.

**[Behind the display engines, grey coats are moving. Up on the turntable gantry, EZRA COLDWELL steps out
of the shadow of the H.T. display engine and draws.]**

(Straight on to `ch7_roll_call`.)

---

## Fail conditions
| Trigger | Result |
|---|---|
| The *Sovereign* is boarded and Nell is downed | Fail: "Nobody else drives her. Nobody ever should." Restart at the last section. |
| The swing bridge opens past 10 degrees (25 s) | Fail: "She insisted. The river insisted more." Restart at Section 4. |
| Cash falls from the engine or the switcher | Fail: "The line goes on without you. It always did." Restart at the last section. |
| Goldie downed on the pilot beam (Section 5) | Fail: "No Goldie, no bang." Restart at Section 5. |
| A civilian is run down on Commerce Street | Fail: "Street running is a privilege." Restart at Section 2a. |
| Cash downed | Standard; checkpoint per section. |

## Optional and ambient lines
- **Fairgoers** (Section 5, cheering): "Is it a parade?" / "It's the parade!" / "Why is the parade shooting?" / "It's an *exhibit*! It's an exhibit of *shooting*!"
- **Vole** (if aboard, throughout): "Mind her paint!" / "That's original *brass*!" / *(after the bridge, quietly, to Nell)* "You drive her very well. *(beat)* I hate it."
- **Captain** (on the elevated): "Look at them down there, children. All those carriages. All those people going home to dinner. *(beat)* We should rob a train after this. A small one. For old times'."
- **Lettie** (on the tender): "Forty-nine. You're still not counting." / *(to Cash, at the bridge, as he lines up the clutch shot)* "Breathe out. You always forget to breathe out."
- **Cash** (FOCUS, Fontcourt's voice, on the bridge shot): **FONTCOURT:** "The bridge is a gentleman, young master. He turns politely. You need only ask him to stop."
- **Goldie** (counting sticks on eight fingers): "Six, seven, eight. Eight sticks. Eight fingers. Isn't that *neat*."
- **Prout** (if the player looks back at the gate): *(writing in a pocketbook)* "Engine. One. Pass: the heir. *(beat)* I shall need that countersigned."

## Trust / honor
| Event | Trust | Honor |
|---|---|---|
| Plate: give / lonely / drive her better | +3 / +3 / 0 | |
| Route: Commerce / Coal Cut | | +2 / 0 |
| Dray horse unharmed (Commerce) | | +2 |
| Wall: Goldie / Nell | 0 | 0 |
| Civilian harmed (systemic) | | per systems |

## Rewards
- **Nell's Plate** (if `nell_has_plate`): Nell wears it for the rest of the game; in the People's Line
  ending it's riveted to the brake stand of the first People's Line engine, re-engraved.
- Strake's **Volley Gun Crank Handle** (collectible; also a camp trophy).
- Collectible newspaper the next morning: `joke_news_19` ENGINE THROUGH EXPOSITION WALL "NOT PART OF
  THE PROGRAMME," CONFIRMS PROGRAMME.
- Flags: `nell_has_plate`; `route_commerce` / `route_coalcut`; `wall_goldie` / `wall_nell`.

## Notes for builders
- The **reverser** mechanic is new and reusable: any locomotive the player boards in free roam should
  support `[THROW REVERSER]`.
- `wall_nell` vs `wall_goldie` changes the opening of `ch7_roll_call`: `wall_nell` gives a larger dust
  cloud (Ironside lose their first volley: AI accuracy -50% for 5 s); `wall_goldie` drops the mural's
  sunrise frame onto the floor as a big piece of extra cover in the east aisle.
- Speeds are for the train sim: a 140-tonne engine; acceleration on the elevated ~0.3 m/s2.
- The Palace tower clock reads 5:29 as they approach; the roll call's deadline is the 6:00 closing gavel.
