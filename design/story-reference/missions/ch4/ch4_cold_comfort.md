# ch4_cold_comfort: Cold Comfort

| Field | Value |
|---|---|
| Chapter | 4, mission 1 of 14 (new; slots after `ch3_sawmill`, before `ch4_pickaxe`) |
| Giver | the Captain |
| Start | The old ore road above Splinter, climbing to Frostbite Ridge (continues from the end of `ch3_sawmill`) |
| Prerequisites | `ch3_sawmill` |
| Unlocks | `ch4_pickaxe` (next morning). Camp NPC Caleb Quarle at Frostbite Ridge. |
| Gang present | everyone. Deacon rides in the chuck wagon, feverish. Corny is In the Know (from `ch3_corny_on_watch`). |
| Teaches | **cold** (body warmth meter, frostbite, layering; nature/systems own the numbers), **fire-making** (kindling, fuel, draught), **navigation by sound** in a whiteout, wagon traversal on ice |
| Length | 20 to 25 minutes |
| Reason to exist | The chapter question is "who already knows?" This mission puts the whole family in one freezing room for a night and lets three people who know (Dee, Corny, and a delirious Deacon who knows something else) each come close to saying it. It also sets up the new camp. |
| Best laugh | Cash, holding a match over a cold stove, looking around the room: "...Is there a bell?" |

**Starting state:** dusk, light snow, falling temperature. Chuck wagon (Mrs. Doyle Catherine), all gang
horses. Deacon's wound from `ch2_orchard_fire` has turned feverish after the sawmill fight.

---

## Part 1: The ore road

**[TITLE CARD, white on black: "Chapter Four. The Deep Dark." Then: a long climb up a switchback
road cut into grey rock. The gang is strung out in a line, heads down, hats tied on with scarves.
Behind them the Whisperpines are a green smudge. Ahead, nothing but white.]**

### 1. Ride up the ore road
- Follow the Captain. Snow thickens over three minutes of riding. The **Warmth** meter appears under
  the health core. Tooltip: *COLD: wet, wind and altitude drain your warmth. Coats, fires, food and
  your horse's flank restore it. A cold man shoots worse.* (Aim sway rises as warmth falls.)
- **Ride chatter** (plays by proximity; the player can ride beside different members):
> **NELL:** Grade's about one in twelve. You could run a narrow-gauge up this. You'd need a Shay. You'd need *our* Shay.
> **CASH:** We left our Shay in a river.
> **NELL:** *(quietly)* I think about her every day.

> **PRATT:** The Hollerhorns. From the Latin *hollerus*, to shout, and *hornus*, a horn.
> **CASH:** *(through his scarf)* That's not—
> `[HABIT CHECK: refined (correct him: "It's not Latin at all.") / rough (cough into the scarf) | -2, witness: chr_pratt]`
> If **refined**: **PRATT:** *(pleased, scribbling)* A man who knows what *isn't* Latin. Interesting. Very *professorial*.
> If **rough**: **PRATT:** Bless you. Or, as the Romans said, *gesundheit*.

> **RUFUS:** *(cheerfully, with frost in his eyebrows)* Can't feel my feet. That's a good sign, isn't it? Means they're not hurting.
> **HEN:** It's not a good sign.
> **RUFUS:** It's a sign, though.

### 2. The ice shelf
- Halfway up, the road crosses a sheet of black ice. Mrs. Doyle stops dead. The chuck wagon begins to
  slide backward toward the drop, with Deacon inside it.
- **Objective: Hold the wagon.** Prompt `[LASSO]` the wagon's tailboard and dally the rope on Biscuit's
  saddle horn; then `[PULL]` (hold, with stamina) while Hob coaxes Mrs. Doyle forward. Hob: "Ask her,
  Cash. Ask her *nicely*." Second prompt: dismount, `[CALM]` on Mrs. Doyle.
> **HOB:** She likes to be asked.
> **CASH:** *(to the Shire, low)* Madame. If you please.
> **[Mrs. Doyle considers this. She walks forward as if it was her idea.]**
> **HOB:** *(moved)* You've got a way of asking, Cash. Like you've had people say yes to you your whole life.
> **CASH:** Horses.
> **HOB:** Hm. Horses.
- (No Cover change; Hob suspects horses, not Cash.)

---

## Part 2: Frostbite Ridge

**[The road tops out. Through the snow: a huge black shape on the ridge, a stamp mill, four storeys
of timber and corrugated iron stepping down the slope, with a rusted tramway cable running off into
the dark. A sign half-buried in drift: HOLLERHORN REDUCTION CO. NO. 3. A subsidiary. TRESPASSERS
WILL BE BILLED.]**

> **CAPTAIN:** *(spyglass up, at fifteen metres)* There. Shelter, children. Four walls and a roof. Step Six.
> **GANG:** *(through chattering teeth)* Step Six.
> **CAPTAIN:** That was nearly enthusiastic.
> **GOLDIE:** It was shivering.

### 3. The watchman
**[A lantern in the mill door. Behind it, an old man in three coats, holding a scattergun at a
dignified angle. This is CALEB QUARLE, 71, the mill's last watchman.]**

> **CALEB:** Company property. State your business.
> **CAPTAIN:** Our business is not freezing to death, friend.
> **CALEB:** Not company business, then. *(He doesn't lower the gun.)* Twelve years I've watched this mill. Company closed it in eighty-one. Said they'd send my wages up on the next ore train. *(beat)* There hasn't been a next ore train.
> **VIRGIL:** Twelve years' back pay. Compound or simple?
> **CALEB:** I've been hoping compound.
> **CALEB:** Gun's loaded with rock salt. It won't kill you. It will *educate* you.

```choice
id: ch4_cold_comfort.watchman
prompt: "CALEB: Company property. State your business."
witnesses: [chr_captain, chr_virgil, chr_dee, chr_pratt, chr_hen]
options:
  - key: a
    label: "Relieve him of duty."
    tag: refined
    line: "CASH: (stepping forward, in a voice he hasn't used in six years, the boardroom voice) Mr. Quarle. On behalf of the company, you are relieved, with thanks. Your diligence has been noted. Go inside and get warm."
    reply:
      - "CALEB: (lowering the gun at once, eyes wet) ...Thank you, sir. Nobody ever said 'with thanks'."
      - "CAPTAIN: (slowly, to Cash) Where'd you get a voice like that?"
      - "CASH: (back in his own voice) Sheriff Fitch. Heard him evict a man once."
      - "HEN: (flat) Fitch doesn't say 'diligence'."
    effects: {cover: -5, honor: 2, flags_set: [caleb_relieved]}
  - key: b
    label: "Offer him the People's Line."
    tag: kind
    line: "CASH: Captain. Tell him about the Line."
    reply:
      - "CAPTAIN: (warming to it immediately) Mr. Quarle. One day there will be a railroad owned by the folk who ride it. And it'll pay its watchmen. On Fridays."
      - "CALEB: (lowering the gun) ...Which Friday?"
      - "CAPTAIN: All of them."
      - "CALEB: (stepping aside) I'll put the kettle on."
    effects: {loyalty: {chr_captain: 1}, flags_set: [caleb_joined_line]}
  - key: c
    label: "Dee's stew."
    tag: deflect
    line: "CASH: Dee. Show him the pot."
    reply:
      - "DEE: (lifting the lid; steam rolls out into the snow) It's a different stew."
      - "CALEB: (staring into it like a man seeing the sea) Different from what?"
      - "DEE: From nothing. You haven't had stew in twelve years. Any stew's different."
      - "CALEB: (stepping aside, gun forgotten) Come in. Come in. Mind the stamps."
    effects: {cover: 1}
```
- In all branches Caleb becomes a camp NPC: he walks the mill at night with his lantern, still on
  watch for a company that doesn't exist. (If `caleb_relieved`: he salutes Cash every morning. Tiny
  Cover hazard, systemic, -2 if a gang member sees it; the player can tell him to stop in
  `side` content.)

---

## Part 3: Make camp

**[INT. STAMP MILL, the battery floor. Forty iron stamps standing in rows like a frozen choir. Wind
through every gap. In the middle, a huge cold cast-iron stove, its flue rising four storeys.]**

> **CAPTAIN:** Hob, horses into the ore bins. Dee, the pot. Goldie, *away* from the pot. Hen, door. Cash, get that stove lit before Deacon turns blue.

### 4. Light the stove (fire-making tutorial)
- The stove needs: kindling (split a crate: `[CHOP]`), tinder (dry paper: there is a stack of 1881
  company notices, "WAGES DELAYED, NOT FORGOTTEN"), fuel (coal from a frozen bunker: `[KICK]` it loose),
  and a match. Fire minigame: blow gently (`[HOLD]`) to feed the flame; too hard puts it out.
- Before the first match, Cash stands in front of the stove for a moment, match in hand, and looks
  around the room.

`[HABIT CHECK: refined (look for a bell pull to ring for the boy who lights the fires) / rough (strike the match yourself) | -2, witnesses: chr_pip, chr_dee]`

> If **refined**: **[CASH turns a full circle, scanning the walls at shoulder height, the way a man
> looks for a bell pull.]**
> **PIP:** What're you looking for?
> **CASH:** ...Draughts.
> **DEE:** *(not looking up from her pot)* There's no bell, *mijo*. You strike it on the box.
> **[CASH looks at her. She stirs. Says nothing more.]**
> If **rough**: **CASH:** *(strikes, misses, strikes, breaks the match, strikes the third)* There.
> **PIP:** You do it like it's the first time every time.
> **CASH:** Keeps it special.

- **Pip copies.** Five minutes later, Pip "lights" the twins' lantern by standing in front of it and
  turning a full circle. If the refined option was taken: Pratt watches him, then watches Cash. (-2,
  scripted, shown as "-2 Pip".)
- When the stove catches, the flue roars, and warm air fills the battery floor. Warmth meters refill.
  The gang drifts in toward the stove one by one. Corny, on the stairs as lookout, without opening
  his eyes:
> **CORNY:** Nothing to report. Some snow.
> **CAPTAIN:** How much snow?
> **CORNY:** *(long pause)* Vigilant amounts.

---

## Part 4: The whiteout

**[The wind changes pitch. Outside the iron windows, the world goes from grey to solid white. HEN
comes in from the door, snow to the knees, and does a headcount without speaking. She stops at
fourteen.]**

> **HEN:** Three missing. Rufus went for wood. Pip went after Rufus. Wick went to find a privy he says he dug here in fifty-nine.
> **CAPTAIN:** Track them.
> **HEN:** Can't. Tracks fill in a minute. *(beat)* I can't track *in* this. Nobody can.
> **AMOS:** We could play.
> **ABSALOM:** From the roof. So they can follow the sound.
> **AMOS:** Fiddle carries further.
> **ABSALOM:** Harmonica cuts through wind.
> **CAPTAIN:** Both of you. Roof. Now. *(to Cash)* You've got the best legs and the worst sense. Go.

### 5. Find the lost (navigation by sound)
- **Mechanic.** Visibility drops to 3 m. The HUD hides the minimap. Amos's fiddle on the mill roof is a
  positional 3D audio beacon: the mill is always where the fiddle is. Absalom's harmonica moves
  around the roof edge to the side nearest the player, so it gets louder when Cash is heading back.
  Warmth drains fast outside; each find refills a little (shared body heat). Three finds, any order,
  each within ~250 m of the mill. A fourth, faint sound (a cello, very far off) is a red herring; see
  ambient lines.
- **The twins play the Ballad.** They can't agree on the key. The player navigates by the argument.
> **AMOS** *(faint, on the wind)*: *—rode in from the east on a horse made of gold—*
> **ABSALOM** *(faint)*: *—that's verse one, we're on verse four—*

**a) Rufus.** Waist-deep in an ore chute, holding an armful of firewood, completely content.
> **RUFUS:** Found the wood!
> **CASH:** You're in a chute.
> **RUFUS:** Wood's in the chute too. It's a wooden chute. I'm in the wood, Cash. *(beat)* Can you pull? I think my legs have gone to sleep, or to somewhere.
- `[PULL]` (stamina). Rufus comes out of the chute; his boots don't. He walks back in his socks,
  holding the wood, saying "that's fine, that's fine" at every step.

**b) Pip.** In a hollow, building a snow fort. It has proper crenellations and a little arched gate.
> **PIP:** I'm not lost. I'm *fortifying*.
> **CASH:** Where did you learn crenellations?
> **PIP:** You said it. In Splinter. You said the sawmill "wanted crenellations". I asked Pratt. He said it's a kind of soup.
> **CASH:** Get up.
> **PIP:** *(not moving, proud)* It's got a *keep*, Cash.

```choice
id: ch4_cold_comfort.fort
prompt: "PIP: It's got a keep, Cash."
witnesses: [chr_pip]
options:
  - key: a
    label: "Kick it down."
    tag: rough
    line: "(CASH puts his boot through the keep. Pip stares at the ruin.)"
    reply:
      - "CASH: Outlaws don't build castles, Pip. They rob them."
      - "PIP: (slowly, getting up, nodding) ...That's better. That's a better thing to be."
    effects: {cover: 2, loyalty: {chr_pip: -1}}
  - key: b
    label: "Fix the gatehouse."
    tag: refined
    line: "(CASH kneels and, without thinking, squares off the gate arch and adds a proper portcullis groove with his thumb.)"
    reply:
      - "PIP: (awed) What's that slot?"
      - "CASH: For the gate. So it comes down. (stops) We're leaving."
      - "PIP: (scrambling up) I'm going to build one at camp. A big one."
    effects: {cover: -2, loyalty: {chr_pip: 1}, flags_set: [pip_fort_at_camp]}
  - key: c
    label: "Carry him back."
    tag: kind
    line: "(CASH picks Pip up bodily and puts him over his shoulder like a sack of feed.)"
    reply:
      - "PIP: (upside down, outraged) I'm FOURTEEN."
      - "CASH: You're cold."
      - "PIP: (after a beat, quieter) ...I'm a bit cold."
    effects: {honor: 1}
```
- If `pip_fort_at_camp`: a snow castle grows outside the mill over the chapter (ambient). It melts in
  Chapter 5's first camp scene as a single sad puddle in a bucket that Pip carried across the desert.

**c) Old Wick.** Sitting perfectly comfortable in a dugout in the hillside, a stub of candle burning,
pipe lit, out of the wind. Over the doorway, cut into the timber lintel: **W. 1859**.
> **WICK:** —and that's why you always dig your privy *uphill* of the mill. *(sees Cash)* Oh. You.
> **CASH:** You dug this.
> **WICK:** Fifty-nine. Rode up with a fellow looking for silver. Found snow. He went home. I stayed a winter. *(pats the wall)* Good wall.
> **CASH:** *(looking at the carving)* Wick. This is real.
> **WICK:** Course it's real. Everything's real. Nobody listens. *(getting up, creaking)* Lead on, son. I'll follow the fiddle. I knew the fella who made that fiddle.
- Collectible: **Wick's Lintel** (photograph opportunity; adds to the "Wick was telling the truth"
  collection in `jokes.md`).

### 6. Back to the mill
- With all three behind him (Pip carried or following, Rufus in socks, Wick on Cash's arm), follow
  the Ballad home. At 30 m the mill appears all at once out of the white, lit gold in every window.
  The twins are still arguing on the roof.
> **ABSALOM:** Verse four's in G.
> **AMOS:** Verse four's in whatever key gets Rufus home.

---

## Part 5: The long night

**[INT. MILL, late. The gang asleep around the stove in a rough circle on saddle blankets, like
spokes of a wheel. Caleb walks the far end of the battery floor with his lantern. Snow ticks on the
iron. Cash is on watch over DEACON, who lies on a pallet near the stove, sweating.]**

### 7. Sit with Deacon (straight beat; no jokes until the end of this section)
- Prompt `[SIT]`. A wet cloth, a tin cup of water. `[COOL HIS BROW]` / `[GIVE WATER]`.
- Deacon talks in and out of fever. The camera stays close and still. No music but the wind.
> **DEACON:** *(eyes half open)* Hot spike. Hot day. Ninety-one degrees at the river and we laid four mile of track.
> **CASH:** Rest, Deacon.
> **DEACON:** Fancy car pulled up. Man got down. Tall. Grey. Shook my hand. *(beat)* Knew my name. Read it off the paysheet, I guess. Still. Knew it.
> **CASH:** *(very still)* ...Who did?
> **DEACON:** Never told anybody. Complicates a man. *(drifting)* You can hate a railroad all day. Hard to hate a hand.

**[CASH looks at his own hand, holding the cup.]**

> **DEACON:** *(suddenly clear, turning his head, looking straight at Cash)* Whose hand was it, son? You'd know. You've got the same—
> **[He coughs. Loses the thread.]**

```choice
id: ch4_cold_comfort.deacon_hand
prompt: "DEACON: Whose hand was it, son? You'd know."
witnesses: []
options:
  - key: a
    label: "Get some sleep."
    tag: deflect
    line: "CASH: Get some sleep, Deacon. I'm right here."
    reply:
      - "DEACON: (closing his eyes) You're always right here. That's the thing about you."
    effects: {}
  - key: b
    label: "A good man's."
    tag: half_truth
    line: "CASH: (quietly) A good man's, I'd guess. Better than his family."
    reply:
      - "DEACON: (a small smile, eyes shut) Most men are. Better than their families. That's how families keep going."
    effects: {honor: 2, flags_set: [deacon_hand_answered]}
  - key: c
    label: "My father's."
    tag: kind
    line: "CASH: (barely aloud) ...My father's, Deacon."
    reply:
      - "(DEACON is asleep. Breathing easier. Whether he heard is not something the game will ever tell you.)"
      - "(CASH sits back. Across the stove, CORNY's eyes are open. They close again, vigilantly.)"
    effects: {honor: 2, flags_set: [deacon_heard_maybe]}
```
- No witnesses means no Cover change, in all three branches. Corny is In the Know, and he isn't
  telling. (`deacon_heard_maybe` gives Deacon one extra line at the Chapter 5 reveal vote: "I think I
  dreamed this once. In the snow.")

### 8. Dee
**[DEE gets up, wrapped in two blankets, and crouches beside Cash with a bowl. She doesn't ask. She
puts the bowl in his hands. Then she takes his hands, bowl and all, in both of hers, and looks at
them.]**

> **DEE:** Hands like these don't know cold.
> **CASH:** They're learning.
> **DEE:** *(holding on a moment longer)* Good. *(standing)* Eat. It's a cold-night stew.
> **CASH:** Different from the other one?
> **DEE:** *(already walking back to her blanket)* Warmer.

**[CASH eats. Caleb's lantern passes at the far end. Corny, from the stairs, eyes shut:]**

> **CORNY:** Nothing to report.
> **CASH:** *(quietly)* Thank you, Corny.
> **CORNY:** Certainly.

- Sleep prompt: `[REST]`. Save.

---

## Part 6: Morning

**[EXT. MILL, dawn. The blizzard has blown out. The sky is a hard, perfect blue. Below the ridge, in
a bowl of white peaks, smoke rises from a town built straight up a mountainside: PICKAXE. A
head-frame. Tramway cables. A great black hole in the mountain above it: the Glory Hole.]**

> **CAPTAIN:** *(spyglass)* Pickaxe. Mines, money, and a doctor for Deacon.
> **PRATT:** And a mining company, Captain. With an engineer. Engineers love a geological report. *(patting his coat)* I happen to have written one.
> **CAPTAIN:** About what?
> **PRATT:** About anything they'd like.
> **CAPTAIN:** Take Cash.

```choice
id: ch4_cold_comfort.morning
prompt: "PRATT: Take Cash? Splendid. A professorial air is exactly what this con needs."
witnesses: [chr_pratt, chr_captain, chr_lettie]
options:
  - key: a
    label: "I'm no professor."
    tag: rough
    line: "CASH: I'm no professor, Pratt. I can't spell Pickaxe."
    reply:
      - "PRATT: Nobody can. There's a K in it for no reason."
      - "LETTIE: There's no K in it."
      - "PRATT: Then where did it go?"
    effects: {cover: 2}
  - key: b
    label: "Who's the engineer?"
    line: "CASH: Who's the engineer?"
    reply:
      - "PRATT: A doctor of something. Old fellow. Collects Latin. We'll get on famously."
      - "(CASH looks at Pickaxe for a long moment. Somewhere in his chest, a very old schoolroom bell rings.)"
    effects: {flags_set: [cash_uneasy_pickaxe]}
```

**Mission complete.** Text: *Frostbite Ridge camp established. Warmth matters in the Hollerhorns:
keep a fire, keep a coat, keep moving.*

---

## Fail conditions
| Trigger | Result |
|---|---|
| Chuck wagon slides off the ice shelf | Fail: "Deacon went over the edge. The gang will not forgive this. Neither will Mrs. Doyle." Restart at Objective 2. |
| Cash's warmth reaches zero in the whiteout | Not a fail. Screen whites out; Cash wakes beside the stove with Hen standing over him. **HEN:** "Found you. You were following a cello." The lost member(s) he hadn't reached were brought in by Hob. Honor unaffected; Cover unaffected; the twins are mildly insulted. |
| Stove goes out three times | Dee lights it. **DEE:** "Move." No penalty except the Habit Check counts as refined. |

## Optional and ambient lines
- **The cello in the whiteout** (the red-herring sound): if the player follows it ~400 m, they find a
  folding chair and a cello case in the snow, both empty, with an engraved card tucked under the
  strings: *The Plunkett National Detective Agency regrets that this evening's musical capture has
  been postponed on account of weather.* (Collectible. No agents are present. Nobody ever explains.)
- **CALEB** (night, passing Cash): "All quiet, sir. Twelve years of quiet. You'd be amazed what a man can hear in twelve years. Mostly snow."
- **GOLDIE** (looking at the stamps): "Forty stamps. Forty! You know what you could crush with forty stamps? Anything. Everything. Rocks."
- **HOB** (at the ore bins): "Mrs. Doyle's in bin four. She likes bin four. I asked."
- **RUFUS** (in socks, at the stove): "Lost my boots in a chute. Could've been my legs. Could've been the chute losing *me*. Good day, really."
- **VIRGIL** (to Caleb): "Twelve years at a watchman's rate, simple interest. You're owed eleven hundred dollars. Less board. You haven't had board. Eleven hundred dollars." **CALEB:** *(weeping a little)* "Nobody's ever done the sum."
- **LETTIE** (beside Cash at the stove): "You were good out there. With the sound." **CASH:** "I've had a lot of music lessons." *(beat)* "From the twins." **LETTIE:** "Nobody's had a music lesson from the twins. They'd charge."

## Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Habit Check: Pratt's "Latin" (refined) | -2 | |
| Watchman: boardroom voice / People's Line / stew | -5 / 0 / +1 | +2 / 0 / 0 |
| Habit Check: bell pull (refined) | -2 | |
| Pip copies the bell-pull turn (if refined) | -2 | |
| Pip's fort: kick / fix / carry | +2 / -2 / 0 | 0 / 0 / +1 |
| Deacon: sleep / good man / father | 0 | 0 / +2 / +2 |
| Morning: no professor | +2 | |

Expected Cover change: -11 to +5.

## Rewards
- Frostbite Ridge camp unlocked (stamp mill: stove, ore-bin stabling, Caleb's watch, the battery floor
  as the camp's central space; camp upgrade slot "Mill Boiler" for heat and hot water, later).
- **Fleece-lined coat** (from the 1881 company stores locker; warmth resistance tier 1).
- Wick's Lintel collectible.
- Flags: `caleb_relieved` / `caleb_joined_line`, `pip_fort_at_camp`, `deacon_hand_answered` /
  `deacon_heard_maybe`, `cash_uneasy_pickaxe`.

## Notes for builders
- Warmth and whiteout visibility values belong to the nature agent (weather) and systems (body
  temperature). This mission only needs: a warmth meter, aim sway scaled by warmth, a whiteout fog
  preset with ~3 m visibility, and two positional audio emitters on the mill roof.
- The Ballad emitters must loop seamlessly for at least 6 minutes; record each twin's part as a
  separate stem so they can be heard "arguing" (keys a tone apart).
- Deacon's scene has no music sting and no comedic camera. Do not cut to reaction shots during it,
  except the single shot of Corny's eyes in option c.
- Caleb's salute (if `caleb_relieved`) is a systemic camp bark: once per in-game morning, only if
  Cash passes within 5 m, Cover -2 if any gang member is within 10 m. Cap at three times per chapter,
  then he stops on his own ("Sorry, sir. Habit. You'll know about habits.") to keep the gag from
  going stale.

## New named characters
| id | Name | Role | Region / location | Voice note | First appears |
|---|---|---|---|---|---|
| `chr_caleb` | Caleb Quarle | last watchman of Hollerhorn Reduction Co. No. 3, unpaid since 1881; becomes a Frostbite Ridge camp NPC | Hollerhorn Mountains / Frostbite Ridge stamp mill | Slow, formal, company-proud; rock salt in the scattergun; hopes for compound interest | `ch4_cold_comfort` |
