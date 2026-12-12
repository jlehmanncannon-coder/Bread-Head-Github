# ch5_nanny: Elbows

| Field | Value |
|---|---|
| Chapter | 5, outline mission 4 of 8 |
| Giver | none (agency scheme; fires on the first visit to Last Resort after `ch5_taking_the_waters`) |
| Start | Last Resort main street, outside the general store |
| Prerequisites | `ch5_taking_the_waters` |
| Unlocks | `ch5_high_noon_ish` |
| Gang present | Pip (holding the horses, then following), Rufus (inside the general store) |
| Teaches / showcases | the **inverted chase**: Cash sprints, Nanny strolls, and her pathing guarantees she is ahead of him; a "shadow" mechanic (Pip tailing Cash, a walking Cover hazard); the systemic Plunketted loop with a unique wake-up |
| Length | 12 to 18 minutes (plus 5 if Plunketted) |
| Reason to exist | Plunkett's secret weapon, and the one person in the game Cash cannot outrun, outshoot or out-talk. The comedy is pure pursuit. The last two minutes are a real conversation. |
| Best laugh | Nanny: "I have outlived four husbands and a war, young man. I can outlast you on a staircase." |

## Location: the Grand Hotel, Last Resort
Attached to the spa by a glass gallery. Sixty rooms on four floors, empty since 1889. A grand
staircase rising through an open atrium; two service stairs; a dumbwaiter; a ballroom on the first
floor with dust sheets on everything; a linen room on the fourth floor with a **laundry chute** down
to the basement wash-house, which opens on the alley behind the bank. Staff: **Alfie Applegate**, the
last bellhop, who has kept his uniform pressed for four years.

---

## Part 1: She walks

**[Last Resort, midday. Heat. RUFUS is inside the general store buying flour and, for reasons he
can't explain, a single lemon. PIP holds the horses at the hitching rail, standing exactly as Cash
stands: weight on one hip, thumb in belt, squinting at nothing.]**

> **PIP:** *(gravel voice)* Hot one.
> **CASH:** You don't have to do the voice.
> **PIP:** *(normal voice)* It's how outlaws talk. *(gravel)* It's how outlaws *talk*.

**[CAMERA: down the long empty street, from the far end, past the bandstand: a very small, very old
woman in black, carrying nothing. NANNY PRUDENCE OAKES. She walks toward them at the exact pace of a
woman going to church. Ten metres behind her, AGENT PERCIVAL LARK, young, dove grey, carries her
carpet bag and a folding stool.]**

**[CASH sees her. He goes still the way a deer goes still. A low, menacing cello note, the kind used
for gunfighters.]**

> **CASH:** *(very quietly)* No.
> **PIP:** Who's that?

```choice
id: ch5_nanny.who_is_that
prompt: "PIP: Who's that?"
witnesses: [chr_pip]
timer_s: 5
default: c
options:
  - key: a
    label: "\"Get the horses out of town.\""
    line: "CASH: Pip. Take the horses to the creek. Now. Don't look back."
    reply:
      - "PIP: (thrilled) Is it a SHOOTOUT?"
      - "CASH: Worse."
      - "PIP: (leading the horses away, whispering to Biscuit) Worse than a shootout."
    effects: {flags_set: [pip_sent_away]}
  - key: b
    label: "\"Bounty hunter.\""
    tag: half_truth
    line: "CASH: Bounty hunter."
    reply:
      - "PIP: (looking at her; she is roughly the height of a hitching post) ...Her?"
      - "CASH: The best there is."
      - "PIP: (drawing his little pistol, enormously excited) I'll cover you."
      - "CASH: You will NOT—"
    effects: {cover: 2, flags_set: [pip_following]}
  - key: c
    label: "Say nothing. Walk."
    line: "(CASH turns and walks quickly toward the hotel without a word.)"
    reply:
      - "PIP: (to the horses, then to himself) He's doing the walk. (He ties the reins and does the walk too, following.)"
    effects: {flags_set: [pip_following]}
```

### 1. The street
- Objective: **Get away from the old woman.**
- She is 60 m away and walking at 1.2 m/s. Cash can sprint at 7 m/s. It does not matter.
- **Inverted-chase rules (builders: this is a scripted pathing puzzle, not a pursuit AI):**
  - Nanny never runs, never hurries, never touches the player until the final scene.
  - Whenever the player breaks line of sight with her, she is moved (off-camera) to a point *ahead* of
    the player on their likely route, chosen from authored "appearance nodes". She is always
    discovered already there: sitting, knitting, or adjusting a picture frame.
  - Each discovery plays one Nanny line and a short "flinch" camera move.
  - If the player tries to leave town on foot or horse, she is at the town line sitting on Lark's
    folding stool. "*Sit up straight in that saddle.*" Cash turns back automatically. The only way
    out is through the hotel (story: the street is "the long way round; she'd only be there").
- First appearance node: as Cash ducks behind the bandstand, she is sitting on its steps.
  > **NANNY:** Cornelius. You're stooping.

**[CASH straightens, involuntarily, and runs for the hotel doors.]**

### 2. The Pip problem (if `pip_following`)
- Pip tails Cash at ~15 m through the whole hotel, hiding behind palms, pillars and dust sheets,
  doing Cash's walk. A small Pip icon on the HUD shows his distance.
- If Pip is within 10 m when Nanny says a line that contains "Cornelius", Pip hears it. The first
  time: tiny slip (-2): **PIP:** *(from behind a palm, whispering)* "*Cornelius?*" Subsequent: no
  further cost (he files it). The "Elbows" moment in Part 3 is the big one (-10) if he's in range.
- The player can lose Pip: send him on an errand (prompt `[SEND PIP]`: "Pip. Find Rufus. Tell him
  the lemon was a mistake."), or ditch him using the dumbwaiter (Pip can't reach the rope).

---

## Part 2: The staircase

### 3. The Lobby
**[The hotel lobby. Dust sheets, palms, a long reception desk. ALFIE APPLEGATE, the bellhop, springs to
attention so hard his cap falls off.]**

> **ALFIE:** WELCOME to the Grand Hotel! Do you have a reservation? You don't need a reservation! Nobody's had a reservation since '89!

`[HABIT CHECK: refined (pick up Alfie's fallen cap, brush it, hand it back with a small nod) / rough (step over it) | -2 if Pip is within 10 m, otherwise none]`
> If refined: **ALFIE:** *(receiving the cap like a medal)* "Thank you, sir. Nobody's picked up my cap since 1889. *(beat)* Nobody's knocked it off, either." If Pip saw: **PIP** *(behind a palm, picking up an imaginary cap and handing it to an imaginary bellhop)*.
> **CASH:** Back way. Stairs. Now.
> **ALFIE:** *(pointing up the grand staircase, joyfully)* Up! Everything's up! *(beat)* There's also a lady on the stairs, sir. Came in the side door. Very small. Asked me to stand up straight. I did.

**[On the first landing of the grand staircase, NANNY is sitting on the window seat, knitting
something long and grey. It is very long. It goes down three steps.]**

> **NANNY:** *(not looking up)* Cornelius.

**[In the corner of the lobby, at a table set for one, SENIOR AGENT HORACE WREN sips tea. He raises the
cup an inch in greeting.]**

> **WREN:** Good afternoon, sir. I shan't interfere. We find it best to stay out of her way. Mrs. Plunkett herself defers to her on matters of posture.
> **CASH:** You brought my *nanny*.
> **WREN:** We brought the only person in the Territory who has successfully put you to bed. *(sip)* We understand it took four years.

### 4. Up (the chase proper)
Three floors of appearance nodes. Every time Cash commits to a route, she's already on it. Lines,
one per node (order randomised, last two fixed):

- *(at the top of a service stair, adjusting a hanging picture)* "This is crooked. You'd have noticed when you were six."
- *(in a corridor, seated on Lark's stool, Lark standing behind her holding the yarn)* "Stop running in the corridor. You'll scuff."
- *(in the ballroom, under a dust sheet that turns out to be her)* "I taught you to waltz in a room exactly like this. You trod on me. I've forgiven you. Mostly."
- *(at the dumbwaiter, as the doors open on the next floor: she is sitting in it)* "Going up? I am."
- *(in a bathroom, from the tub, fully clothed, knitting)* "Wash behind your ears. I can see them from here."
- *(on a balcony, when Cash goes out the window to climb along the ledge)* "Inside. You'll catch your death. Or worse, a *tan*."
- *(fixed, second-to-last: at the top of the grand staircase, as Cash runs up from below)* "I have outlived four husbands and a war, young man. I can outlast you on a staircase."
- *(fixed, last: see Part 3.)*

**Ambient during the chase:**
> **ALFIE** *(following, delighted, carrying Cash's hat which fell off)*: "Your hat, sir! SIR! I haven't carried a hat in FOUR YEARS!"
> **AGENT LARK** *(apologetically, holding yarn)*: "So sorry, sir. She said to stand here. I've learned not to ask where 'here' will be."
> **CASH** *(muttering, sprinting)*: "Seventy-nine stairs. She's eighty. *How.*"
> **NANNY** *(from somewhere he can't see her)*: "Eighty-one stairs, Cornelius. Count properly."

### 5. FOCUS does not help
- If the player triggers FOCUS during the chase: time slows. Fontcourt's voice:
  > **FONTCOURT** *(in Cash's head)*: "Posture, young master. The elbow is a gentleman."
  > **NANNY** *(in slow time, at the same speed as everyone else, because she has always moved at exactly this speed)*: "Ah. Monsieur Fontcourt. He was always too fond of you."
- (No mechanical effect. It's a joke. FOCUS refills afterwards.)

---

## Part 3: Cornered

### 6. The fourth-floor stairs
**[The fourth-floor service stair. Narrow. Cash runs up. At the top, sitting on the top step in the
door to the linen room, blocking it completely with eighty years and a ball of wool: NANNY. Below him,
coming up, LARK with the stool. Cash is cornered on the stairs, three steps below her, which puts
their eyes level, which is what she wanted.]**

**[She puts down the knitting. She looks at him. A long look. Cash, breathing hard, has one hand on
the rail, the other arm out wide, elbow cocked like a man about to draw.]**

> **NANNY:** Cornelius.
> **CASH:** Nanny.
> **NANNY:** Elbows.

- Pip check: if `pip_following` and Pip is within 10 m (he will be on the stair below Lark unless
  lost), Pip hears "Cornelius" and "Elbows" and Cash's "Nanny". Cover -10: **PIP:** *(a whisper that
  carries up the stairwell)* "...*Nanny?*"

```choice
id: ch5_nanny.elbows
prompt: "NANNY: Elbows."
witnesses: [chr_pip]
timer_s: 6
default: a
options:
  - key: a
    label: "Fix your elbows."
    tag: refined
    line: "(CASH, slowly, helplessly, brings his elbows in to his sides. He stands up straight. Shoulders down. Chin level. Perfect.)"
    reply:
      - "NANNY: (a long breath out, deeply satisfied, the look of a woman who has seen a cake rise) There he is."
      - "NANNY: (picking up her knitting, standing, moving aside from the door) Go on, then. I've seen what I came to see. They can't say I didn't teach you."
      - "CASH: You're letting me go?"
      - "NANNY: Pride, Cornelius. It's a sin. I've had eighty years to practise it."
    effects: {cover: 0, flags_set: [nanny_released_pride]}
  - key: b
    label: "Run."
    tag: rough
    line: "(CASH turns and runs back down the stairs, past Lark, who flattens himself to the wall and says 'Sorry, sir.')"
    reply:
      - "NANNY: (calling after him, not raising her voice, because she never has) The linen room has a chute, Cornelius. You'll go down the chute. I know you'll go down the chute. You always went down the chute."
      - "CASH: (from below, furious) I'm NOT going down the chute."
      - "NANNY: (knitting) Yes, dear."
    effects: {cover: 2, flags_set: [nanny_chase_continues]}
  - key: c
    label: "Hug her."
    tag: kind
    line: "(CASH climbs the three steps and puts his arms around her. She is very small. He holds on longer than he means to.)"
    reply:
      - "NANNY: (stiff as a board; then, after a while, a hand on his back, one pat) ...Well."
      - "NANNY: Well. That's not in the Handbook."
      - "LARK: (quietly, from below, deeply moved, writing in his notebook) It is not."
      - "NANNY: (letting go, brisk, eyes bright) Go on. Go. Before I remember what I'm for."
    effects: {cover: 0, honor: 2, flags_set: [nanny_released_shock]}
```

### 7a. Let go (`nanny_released_pride` or `nanny_released_shock`)
**[NANNY steps aside from the linen-room door. She holds up the knitting. It is a scarf, grey, about
six metres long.]**

> **NANNY:** One row every week since you left. I didn't know where to send it.
> **CASH:** It's a desert.
> **NANNY:** Wear it anyway. *(She winds it round his neck, three times, a fourth.)* Your mother's well. She sleeps badly. She writes to you every week and tells everyone she doesn't.
> **CASH:** I know.
> **NANNY:** Do you read them?
> **CASH:** *(beat)* All of them.
> **NANNY:** *(looking hard at his face)* Don't tell me you're happy. Show me your teeth.

**[He does, reluctantly. A real smile, the first one in the chapter.]**

> **NANNY:** Ah. You *are* happy. *(She sits down on the top step, as if her legs have only now remembered they're eighty.)* Well. *(beat)* Drat.
> **NANNY:** *(waving him on, to Lark)* Tell Mr. Wren I failed. He'll write it down. He likes writing things down.
> **LARK:** Ma'am, you've never failed.
> **NANNY:** Then he'll enjoy it. Go on, Cornelius. Chute. You always did like the chute.

**[CASH goes into the linen room, opens the hatch of the laundry chute, looks back once, and drops in.]**

### 7b. The chute (`nanny_chase_continues`)
- Cash has 40 s to reach the linen room by another stair before Lark and Alfie (who is now, without
  being asked, helping Lark, because it's nice to have a job) block the corridors. Nanny does not
  move from her step. She does not need to.
- If he reaches the chute: he drops in. **[CAMERA: falls with him through four floors of dark
  canvas, landing in a mountain of four-year-old hotel sheets in the wash-house.]** On the top of
  the pile, already there, neatly folded: a long grey scarf, with a note pinned to it: "*Told you.
  — P.O.*" Then continue to 8.
- If Lark's net lands (Lark carries a hand net; 2 catches, as Tangle pips) or Alfie stands in the way
  and Cash chooses not to shove an old bellhop (a prompt: `[SHOVE]` or `[STOP]`; stopping is a
  catch): **Plunketted.** Go to 7c.

### 7c. Plunketted (unique variant)
- Fade. **"PLUNKETTED."** Wake aboard **the Courtesy**, which is parked on the Last Resort spur behind
  the spa, steaming gently.
- He is in a nightshirt, in a bed with hospital corners, with his arms outside the covers. Sitting
  beside the bed, knitting: NANNY. POMFREY stands at the door with a tray.

> **NANNY:** Cornelius. You've been asleep for nine hours. Elbows off the counterpane.
> **POMFREY:** *(with real tenderness)* Good evening, Mrs. Oakes. Good evening, sir. It's like old times. I've warmed the milk.
> **NANNY:** He'll want the skin taken off it.
> **POMFREY:** I've taken the skin off it, madam.
> **CASH:** *(staring at the ceiling)* I'm thirty.
> **NANNY:** Then drink it like you're thirty.

- Escape (standard Courtesy kit, short variant): the window is unlatched. It was unlatched by Nanny.
  If Cash checks it, she says, without looking up: "*I've left you the window. Don't tell Mr. Wren.*"
- As he goes, Pomfrey's thrown item is replaced: NANNY throws the scarf. "*It's a desert. Wear it
  anyway.*" (Same reward as 7a; the "teeth" exchange is skipped.)
- On escape: Evening Dress and Scrubbed statuses applied (here, a nightshirt under a dressing gown
  counts as Evening Dress for Cover purposes, systems-wise; Pip, if he sees it: "Is that what
  outlaws wear to bed?").

### 8. Out the back
**[The alley behind the bank. Cash emerges from the wash-house in a scarf six metres long. PIP is at
the end of the alley with the horses (if sent away, he's come back because "it was quiet and I got
worried"). RUFUS beside him with a sack of flour and a lemon.]**

> **RUFUS:** Where'd you get a scarf?
> **CASH:** Found it.
> **RUFUS:** In the *Scorch*?
> **CASH:** It's a lucky scarf.
> **RUFUS:** *(genuinely moved)* Oh, I could use one of those.

- If Pip heard "Nanny" (Cover -10 applied): **PIP:** *(very carefully, in his own voice)* "Cash. Who was the little lady?" A short exchange plays using the three standard Cover answers (bible 6.6):

```choice
id: ch5_nanny.who_was_she
prompt: "PIP: Who was the little lady? You called her Nanny."
witnesses: [chr_pip, chr_rufus]
condition: "flag(pip_heard_nanny)"
options:
  - key: a
    label: "\"Corny's nanny.\""
    tag: blame
    line: "CASH: She's Corny's nanny. She's been looking for him. Don't tell him. He's embarrassed."
    reply:
      - "PIP: (slowly) ...She called YOU Cornelius."
      - "CASH: She's very old, Pip. She thinks everyone's Cornelius."
      - "RUFUS: My gran thought everyone was a man called Davey. Even the cow."
    effects: {cover: 5, loyalty: {chr_corny: -1}, flags_set: [blamed_corny_nanny]}
  - key: b
    label: "\"Everybody has a nanny.\""
    tag: half_truth
    line: "CASH: Everybody had a nanny, Pip."
    reply:
      - "PIP: (stopping dead) I didn't."
      - "RUFUS: I didn't."
      - "CASH: (a beat too late) ...A figure of speech. Like... a granny."
      - "PIP: (looking at him for a long moment) Okay, Cash."
    effects: {cover: -5}
  - key: c
    label: "Hand him the lemon."
    tag: deflect
    line: "(CASH takes the lemon from Rufus and gives it to Pip, gravely, like a medal.)"
    reply:
      - "PIP: (holding it) What's this for?"
      - "CASH: Being a good lookout."
      - "PIP: (so proud he forgets everything) I was a GOOD LOOKOUT. (to Rufus) I got a LEMON."
      - "RUFUS: That was my lemon."
    effects: {cover: 2}
```

**[They ride out. Up on the fourth floor of the hotel, in a window, a very small figure watches them
go. Then sits, and begins a new row.]**

**Mission complete.**

---

## Fail conditions
None. Capture diverts to 7c and the mission completes on reaching Pip. Shooting at Nanny or Lark:
the gun clicks empty, every time, for the whole mission. **CASH:** *(looking at it)* "...She unloaded
it. When did she unload it?" (Honor -5 for the attempt, once.)

## Optional and ambient lines
- **ALFIE APPLEGATE** (if the player talks to him after): "Will you be staying with us, sir? The lady's taken a room. Paid for a year. Said she'd 'see how it went'."
- **NANNY** (if the player stays still and lets her approach in Part 1, before the hotel): she walks right up, straightens his collar, and walks on past without stopping. Cover -2 if Pip saw. Then the mission continues as if he ran (she's already at the bandstand).
- **WREN** (if the player passes his table a second time): "Do give my regards to your elbows."
- **AGENT LARK** (if spoken to): "I'm Agent Lark, sir. I'm assigned to Mrs. Oakes. I'm told it's a promotion. I've been told that twice. By her."
- **TOWNSFOLK** (main street): "Was that fella running from that little old lady?" / "Smart."

## Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Pip: horses / bounty hunter / walk | 0 / +2 / 0 | |
| Pip hears "Cornelius" during the chase (first time) | -2 | |
| Pip hears "Cornelius. Elbows." (`pip_heard_nanny`) | -10 | |
| Elbows: fix / run / hug | 0 / +2 / 0 | 0 / 0 / +2 |
| Who was she: Corny's nanny / everybody / lemon | +5 / -5 / +2 | |
| Shooting at Nanny (once) | | -5 |
| Returning Plunketted (systemic) | -10 / -2 | |

## Rewards
- **Nanny's Scarf** (item): grey, six metres. Cosmetic (wearable: worn, it trails behind Cash's
  horse). Heat-stroke resistance +10% in the Scorch "because she'd want you to". Camp reaction if worn
  in view: **DEE:** "Who knitted that? Somebody who loves you, and can't purl." No Cover cost.
- Wren's Itinerary, Chapter 5 page (on Wren's table): "*12:02 Mrs. O. commences walking. 12:03 Mr. H.
  commences running. 12:31 Mrs. O. commences winning. (Certainly.)*"
- Agency systemic encounters in the Scorch gain a rare variant: Nanny on a bench in any town,
  knitting, who says one line and does nothing else.

## Notes for builders
- Flags set: `pip_sent_away` / `pip_following`, `pip_heard_nanny` (set by the -10 event),
  `nanny_released_pride` / `nanny_released_shock` / `nanny_chase_continues`, `blamed_corny_nanny`.
- The inverted chase is a set of **appearance nodes** (12 authored in the hotel, 4 on the street,
  2 at the town line). Nanny teleports only while unseen, to a node on the player's projected path
  that is at least 15 m ahead. She must never be seen moving faster than 1.2 m/s.
- Nanny and Lark are non-hostile and undamageable; the player's weapons are disabled near Nanny by
  story (she unloaded them).
- `ch5_the_long_ride` reads `pip_heard_nanny` for Pip's trial line.

## New named characters in this mission
| id | Name | Role | Region / location | Voice note | First appears |
|---|---|---|---|---|---|
| `chr_alfie` | Alfie Applegate | Last bellhop of the Grand Hotel | Last Resort | Over-eager; uniform pressed for four years; thrilled to carry anything | `ch5_nanny` |
| `chr_edwin` | Agent Edwin Lark | Plunkett agent assigned to Nanny Oakes (carries her bag and stool) | Last Resort / the Scorch | Young, apologetic, quietly moved; has learned not to ask where "here" will be | `ch5_nanny` (silent cameo at the end of `ch5_taking_the_waters`) |
