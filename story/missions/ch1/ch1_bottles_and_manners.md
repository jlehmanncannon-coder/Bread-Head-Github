# ch1_bottles_and_manners: Bottles and Bad Manners

| Field | Value |
|---|---|
| Chapter | 1, mission 4 of 10 |
| Giver | Lettie Crane |
| Start | Coyote Elbow camp, sunrise; ride to Dry Wash (1.5 km west) |
| Prerequisites | `ch1_where_have_you_been` |
| Unlocks | with `ch1_horse_sense`: `ch1_wages_of_sin` |
| Teaches | aim, fire, reload, ammunition, **ducking behind** objects (physical shelter), moving targets, **the Gilded Hour** |
| Length | 10 to 14 minutes |
| Reason to exist | Gunplay tutorial framed as the gang's most important friendship, and the first time Cash's upbringing (the Gilded Hour) is visibly the thing that makes him dangerous. |
| Best laugh | Fontcourt, in the Gilded Hour: "Posture, young master. The elbow is a gentleman." |

**Naming note for builders:** "cover" (taking shelter) and **Cover** (the meter) collide. Settled
(BRIEF section 10, docs/DECISIONS.md D3): the meter is **Cover**; the on-screen prompt for physical
shelter is `[DUCK BEHIND]` and never says "Cover"; rules code calls it `shelter`.

---

## Opening

**[Sunrise. Lettie is already mounted at the edge of camp, rifle across her saddle. She tosses Cash a
paper box of cartridges as he walks out of his tent. He catches it.]**

> **LETTIE:** Figured you'd have none. You never do.
> **CASH:** Under separate cover.
> **LETTIE:** What?
> **CASH:** Nothing.

**[Ride to Dry Wash. Lettie rides beside him in silence for a while.]**

> **LETTIE:** Captain was worried. Said you'd been taken by the law. Hen said you'd found a woman. Rufus said a well.
> **CASH:** What did you say?
> **LETTIE:** I said you'd be back.
> **CASH:** I came back.
> **LETTIE:** *(looking straight ahead)* I said it about eleven times.

**[Dry Wash: a dry creek bed under a sandstone bank, a row of bottles on a log, tin cans, a scarecrow
in a bowler hat that Lettie made and has shot four hundred times. She dismounts.]**

> **LETTIE:** Same as always. Score's forty to forty. *(taps her hat band, where tally marks are scratched in two columns)* Don't say there was wind.
> **CASH:** There's no wind.
> **LETTIE:** Don't say it *later*.

---

## Objectives

### 1. Load your revolver
- Prompt: `[RELOAD]` with cartridges in inventory. Cash loads six. He does it the way he was taught: one
  cartridge at a time, rotated with a little flourish of the wrist. Lettie watches the flourish.

### 2. Shoot the bottles (aim, fire)
- Six bottles on the log at 12 m. Prompts: `[AIM]`, `[FIRE]`. Each hit shatters with a satisfying
  report. Hit counter on-screen.
- Lettie shoots her row after him, fast, without seeming to aim.
- **Lettie lines per player result:**
  - 6/6: "Hm. Arm's still there."
  - 4 to 5: "Three days in a feather bed'll do that." (Cash: "There was no feather bed." Lettie: "You smell like one.")
  - 0 to 3: "Are you aiming at the bottles or the *idea* of bottles?"

### 3. Reload under time
- Lettie sets up twelve more and starts counting aloud. Prompt: `Reload faster: tap [RELOAD] while
  moving.` (Gunplay team: this teaches whatever reload model ships; script only needs the beat.)
> **LETTIE:** One. Two. Three. You reload like you're setting a table.
- `[HABIT CHECK: refined (line the spent cases up neatly on the log) / rough (let them fall) | no gang witnesses except Lettie: -2]`
> If refined: **LETTIE:** *(staring at the little row of brass)* Did you just... tidy?
> **CASH:** Habit.
> **LETTIE:** From where?

### 4. Moving targets
- Lettie throws tin cans in arcs from behind the log. Three rounds of three cans. Prompt: `Lead your
  target.`
> **LETTIE:** *(throwing)* Ma used to say I had a good arm. For a girl. *(throwing)* I hit her husband with a can once.
> **CASH:** On purpose?
> **LETTIE:** *(throwing)* He thought it wasn't.

### 5. Get behind something (sheltering)
- Lettie walks thirty metres up the wash and turns around with her rifle.
> **LETTIE:** Now. Get behind that rock. I'm going to shoot near you.
> **CASH:** Near.
> **LETTIE:** Near. It's rock salt. Mostly.
- Prompt: `[DUCK BEHIND]` the boulder. Lettie fires rock salt at any exposed part of Cash (small
  damage, a comic "OW"). Cash must pop out and hit the scarecrow beside her three times between her
  shots. Teaches peeking/blind-fire (gunplay team decides). Lettie's pattern: three shots, reload,
  repeat; the reload is the window. (Builders: Lettie's '73 is loaded with `c44_40_wax` nonlethal
  rounds, the closest real load in `data/weapons/ammo.json`; "Mostly." covers it.)
- **Lettie barks while firing:**
  - "Elbow's out, Cash."
  - "I can see your hat. Your hat can see me."
  - "That's salt, you big baby."
- **Cash barks when hit by salt:** "OW." / "That's not near." / "That's very near."

### 6. Six at once (the Gilded Hour)
**[CUTSCENE. Lettie walks back, picks up six bottles, one in each hand and four in the crook of her
arms. She looks at him.]**

> **LETTIE:** I throw all six. Nobody hits six.
> **CASH:** You've hit six.
> **LETTIE:** I've hit five. I told everybody six. *(beat)* You tell anybody, I'll salt you somewhere that matters.

**[She throws. The bottles go up in a glittering spray against the sunrise. The sound drops away. Time
slows. The light goes warm and golden; the bottles hang in it. His christening watch ticks, loud as a
metronome. A thin, elegant voice, French, elderly, close to Cash's ear.]**

> **FONTCOURT (V.O.):** Posture, young master.

**[Cash's shoulders square. His feet move, without his asking, into a fencer's stance.]**

> **FONTCOURT (V.O.):** The elbow is a gentleman.

- **Gilded Hour tutorial** (gunplay.md F). UI shows the Nerve bar, full. Prompts: `[GILDED HOUR]`
  (already active in this scripted moment), `[AIM]`, then `[FIRE] on the tick`: each shot fired on the
  watch's tick has no kick and no bloom, and each on-tick hit builds the chain. The Hour never aims for
  him: the player aims and hits all six. If they fire off the tick or miss, Fontcourt says: "Patience.
  Speed is merely patience in a hurry." and time stays slowed (Nerve does not drain here; cannot fail).
- On the sixth hit: the last ticks run together like one roll of thunder. Six bursts of glass. Colour returns.
> **FONTCOURT (V.O.):** *(fading)* Bien. Again tomorrow.

**[Silence. Glass rains onto the sand. LETTIE stares at the empty air.]**

- Tooltip: *The Gilded Hour slows time and spends Nerve. Fire on the tick. Nerve refills over time
  and with... composure.* (Refills: systems.md 2.1 and gunplay.md F.2.)

### 7. Explain yourself
> **LETTIE:** *(quietly)* Where'd you learn that.

```choice
id: ch1_bottles_and_manners.where_learned
prompt: "LETTIE: Where'd you learn that."
witnesses: [chr_lettie]
timer_s: 8
default: d
options:
  - key: a
    label: "A Frenchman."
    tag: half_truth
    line: "CASH: Old Frenchman. Taught... fighting."
    reply:
      - "LETTIE: What kind of fighting does a Frenchman teach?"
      - "CASH: The slow kind."
      - "LETTIE: (nodding, oddly satisfied) Figures. They're slow about everything. Eating. Wars."
    effects: {cover: -2}
  - key: b
    label: "Practice."
    line: "CASH: Practice."
    reply:
      - "LETTIE: I practise. I've practised since I was nine. (beat) Practice doesn't make a man look like that."
      - "CASH: Like what?"
      - "LETTIE: Like he's being watched by somebody he's scared of."
    effects: {}
  - key: c
    label: "Same place you learned to lose."
    tag: rough
    line: "CASH: Same place you learned to lose."
    reply:
      - "LETTIE: (a long beat, then she laughs, properly, once) Forty-one to forty. You son of a gun."
      - "(She scratches a mark on his side of the hat band. Hard.)"
    effects: {cover: 5, loyalty: {chr_lettie: 1}}
  - key: d
    label: "Touché."
    tag: refined
    line: "CASH: (a small, gracious bow) Touché."
    reply:
      - "LETTIE: ...Too-shay."
      - "CASH: It's what you say when—"
      - "LETTIE: I know what it is. I know what it is, Cash. Where'd YOU learn it?"
      - "CASH: (picking up a bottle neck, not looking at her) Card game."
    effects: {cover: -5}
```
- Note the timer: if the player hesitates, Cash's upbringing answers for him with "Touché." This is the
  Habit Check idea expressed as a dialogue default. It should feel like the game caught you.

### 8. Ride back
**[The ride back to camp. The scarecrow's bowler is still smoking.]**

> **LETTIE:** You ever think about what you'd do with real money?
> **CASH:** *(long stare at the prairie)* Every day.
> **LETTIE:** Me too. I'd buy a house with a door that shuts. Just to shut it.
> **CASH:** *(quietly)* That's a good thing to want.
> **LETTIE:** What would you buy?
> **CASH:** *(beat)* Nothing.
> **LETTIE:** Nothing?
> **CASH:** I'd buy nothing, and keep everything I've got.
> **LETTIE:** *(glances at him)* You've got nothing.
> **CASH:** *(looking at her, then at the camp smoke on the horizon)* Yeah.

**Mission complete.**

---

## Fail conditions
| Trigger | Result |
|---|---|
| Player shoots Lettie | Not possible: friendly fire is blocked in this mission (shots pass harmlessly; Lettie: "You're aiming at me. I can tell. Don't."). |
| Player rides off | Lettie: "Fine. I'll mark it forfeit." The mission pauses; return to Dry Wash to resume. Forfeit adds a point to her side. |

## Optional and ambient lines
- **LETTIE** (idle, between rounds): "You hold that gun like it was handed to you on a cushion."
- **LETTIE:** "My pa shot left-handed. Only good thing about him was his left hand."
- **LETTIE** (if the player shoots the scarecrow's hat off): "Leave Mr. Plunkett alone. He's had a hard life." *(She named the scarecrow after a word she saw on a poster. She doesn't know what it means. Tiny dramatic irony; no Cover effect.)*
- **CASH** (if he misses three in a row): "Wind." **LETTIE:** "I SAID."

## Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Tidy spent cases (Habit Check refined) | -2 | |
| A Frenchman / Practice / Same place you learned to lose / Touché | -2 / 0 / +5 / -5 | |

## Rewards
- 2 boxes of revolver cartridges (Lettie's).
- The Gilded Hour unlocked (tier 1, gunplay.md F.3).
- Lettie's hat-band score initialised at 40 to 40 (+1 to whoever won the bottle round); this score is a
  persistent stat that appears in `ch6_rain_check`.
