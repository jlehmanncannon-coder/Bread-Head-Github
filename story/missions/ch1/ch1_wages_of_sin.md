# ch1_wages_of_sin: The Wages of Sin

| Field | Value |
|---|---|
| Chapter | 1, mission 6 of 10 |
| Giver | the Captain |
| Start | Captain's map table, Coyote Elbow; job at Coffin Bend on the Adequate to Mile 40 stage road |
| Prerequisites | `ch1_bottles_and_manners`, `ch1_horse_sense` |
| Unlocks | `ch1_fine_craftsmanship`, `ch1_penny_ante` |
| Gang on the job | the Captain, Cash, Lettie, Deacon, Hen (scout), Nell (getaway buckboard) |
| Teaches | ambush positioning, first real gunfight vs. armed guards, coach chase and boarding, **looting bodies and containers**, strongboxes, honor choice |
| Length | 15 to 20 minutes |
| Reason to exist | First job with the gang; shows that the gang's grievance against the H.T. is real; first time Cash sees his uncle's name; first honor choice with weight. |
| Best laugh | "Uncle— ...Sam. Uncle Sam won't see a cent of this." |

## Location: Coffin Bend
A narrow S-bend where the stage road drops through a rocky cut between two sandstone shoulders, 6 km
east of Adequate. Good high ground on both sides. A dead cottonwood at the top of the bend (Hen's
signal post). The H.T. track-gang camp, "Mile 40", is 4 km further east: tents, a cook wagon, forty
men laying rail.

---

## Briefing (cutscene, camp)

**[The CAPTAIN's map table: a hand-drawn map of Big Lonesome on a door laid over two barrels. Wooden
chess pieces for people. A spyglass she doesn't need.]**

> **CAPTAIN:** Step Two. The H.T. paymaster's coach. Twice a month it carries wages from the Adequate depot to the track gang at Mile 40. Four guards. Company bulls. Two outriders. A strongbox.
> **VIRGIL:** *(from his crate)* Three hundred and some in wages. And a second purse they call the Directors' Discretionary.
> **CASH:** What's that for?
> **VIRGIL:** Discretion.
> **CAPTAIN:** *(moving pieces)* Hen signals from the dead tree. Lettie on the north shoulder. Deacon and I on the south. Cash, you're the road.
> **CASH:** I'm always the road.
> **CAPTAIN:** You're very good at being the road. Nell waits at the creek with the buckboard. We take the Directors' purse. We leave the men's wages.
> **VIRGIL:** I object. For the minutes.
> **CAPTAIN:** Noted. Overruled. Step Two.
> **GANG:** *(without enthusiasm)* Step Two.

**[DEACON, lowering himself onto a barrel with a hand on his back, looks at the map.]**

> **DEACON:** Mile 40. I laid track out past there in '79. Hot summer. Lost two men to the heat. Company docked their pay for the days they were dead.
> **CASH:** *(quietly)* ...They docked it.
> **DEACON:** For the days they were dead. *(beat)* That reminds me of a man I knew. *(He doesn't continue.)*

---

## Objectives

### 1. Ride to Coffin Bend
- Ride with the gang (group ride; the gang matches the player's pace). Ambient banter on the ride:
> **LETTIE:** Forty-one to forty.
> **CASH:** Forty to forty-one.
> **LETTIE:** Don't.
> **HEN:** Quiet. *(beat)* Thank you.

### 2. Take position
- At the bend, the Captain assigns positions. The player's marker: **the road**, at the top of the S,
  standing in the open. Prompt: `Wait for Hen's signal.`
- While waiting, the Captain calls up from the south shoulder:
> **CAPTAIN:** Cash. Remember. We're not killers. We're a list of grievances with guns.
> **CASH:** Yes, Captain.
> **CAPTAIN:** Grim particulars, son.
> **CASH:** Grim particulars.

### 3. Stop the coach
**[Hen waves her hat from the dead cottonwood. Hooves. The coach rounds the bend: maroon and gilt, the
winged-locomotive crest on the door. Cash stands in the road with his revolver at his side.]**

```choice
id: ch1_wages_of_sin.stop_the_coach
prompt: "(The coach is fifty metres away and coming fast. Cash is standing in the road.)"
witnesses: [chr_captain, chr_lettie, chr_deacon, chr_hen]
timer_s: 4
default: c
options:
  - key: a
    label: "Fire in the air."
    tag: rough
    line: "CASH: (firing twice into the air) HOLD IT!"
    reply: ["(The driver hauls on the brake. The coach slews to a stop in a cloud of dust. The guards' hands go to their rifles.)"]
    effects: {cover: 1}
  - key: b
    label: "\"In the name of the Grim Particulars!\""
    line: "CASH: In the name of the Grim Particulars, stand and deliver!"
    reply:
      - "(The coach stops. From the north shoulder:)"
      - "LETTIE: (not quite under her breath) 'Stand and deliver'?"
      - "CAPTAIN: (from the south shoulder, delighted) I LIKE it."
    effects: {cover: -2, loyalty: {chr_captain: 1}}
  - key: c
    label: "Raise a hand politely."
    tag: refined
    line: "(CASH lifts one gloved hand, palm out, the way a gentleman signals a hansom cab.)"
    reply:
      - "(The coach stops. Out of pure habit, the driver stops. He looks confused at himself.)"
      - "DRIVER: ...Where to, sir?"
      - "HEN: (from the tree, flat) That shouldn't have worked."
    effects: {cover: -5}
```

### 4. The gunfight
- The guard captain stands up on the box with a shotgun.
> **GUARD CAPTAIN:** That's H.T. property, you saddle tramp!
> **CASH:** *(Habit Check opportunity, see below)*
- `[HABIT CHECK: refined ("Actually, it's the property of the shareholders—") / rough (shoot the shotgun out of his hands) | -2, witnesses: gang]`
- Fight: 4 **company bulls** (guards, pistol and shotgun) at the coach + 2 **outriders** (rifles) who
  ride in from behind after 10 s. Gang members fire from the shoulders. This is the first fight with
  hostile enemies: teach ducking behind the rocks of the cut (`[DUCK BEHIND]`), and that the Gilded Hour works in a real fight.
- Enemies knocked down are "laid out" (cartoon unconscious or dead per systems; blocky figures go flat
  with little stars or crosses; systems decide). Gang members can be "winged" but not die in this
  mission.
- **Company bull barks** (also in barks.json under outlaw/lawman-like hostiles; these are railroad police):
  - "For the H.T.! And for my pension!"
  - "They're on the rocks! Shoot the rocks!"
  - "I don't get paid enough for this. I get paid NEXT, actually. It's in the box."
- **Gang barks:**
  - **LETTIE:** "Got one. That's forty-two." / "Cash, left. Your left. Your *other* left."
  - **CAPTAIN:** "Steady, children! Steady!"
  - **DEACON:** "I'm too old for this. I was too old for this last time."

### 5. The coach bolts
- When the last guard falls, the driver whips the team and the coach bolts down the bend toward the
  creek with the strongbox on the roof. Scripted.
> **CAPTAIN:** It's running! Cash! The box!
- Prompt: `[CALL HORSE]`. Biscuit arrives at a gallop. Chase the coach (600 m). The shotgun guard on
  the roof (he got back up) fires backward. Prompt as Cash draws level: `Ride alongside and [JUMP] to
  board.` Board the coach; fight the guard on the roof (melee prompt or a point-blank shot); pull the
  brake lever. The coach stops at the creek. Nell is there in the buckboard, timing it.
> **NELL:** Four minutes eleven from the bend to the creek. We can do three fifty.

### 6. Loot (looting tutorial)
- Prompt: `Search the guards. [LOOT] takes everything; hold to choose.` (Systems: loot UI.)
  Typical guard loot: cartridges, 20 to 60 cents, chewing tobacco, a harmonica, a photograph of
  someone's mother, a company pay chit.
- Shooting the strongbox padlock: prompt `Shoot the lock.` Inside, two items:
  - **Wage envelopes** (a bundle of forty, $9.40 each, each with a man's name: "BRENNAN, P.",
    "NOVAK, J.", "OYELARAN, T.", "GUTIÉRREZ, R.", "MOSS, A."...). $376 total.
  - **Directors' Discretionary purse**, red leather: $300 in banknotes.
  - **The pay ledger.** Cash opens it.

**[CLOSE-UP: the pay ledger's final page. A signature in confident, swooping ink:]**
> *Approved. T. Harrowgate, Acting Chairman.*

**[CASH stares at it. The CAPTAIN rides up behind him.]**

> **CASH:** *(under his breath, before he can stop it)* Uncle—

```choice
id: ch1_wages_of_sin.uncle
prompt: "CASH: Uncle—  (The Captain is right behind him.)"
witnesses: [chr_captain]
timer_s: 3
default: a
options:
  - key: a
    label: "...Sam."
    tag: blame
    line: "CASH: —Sam. Uncle Sam won't see a cent of this."
    reply:
      - "CAPTAIN: (a beat; then a slow, approving nod) Damn right he won't. Taxes are theft, children!"
      - "DEACON: (from the shoulder) We don't pay taxes, Captain."
      - "CAPTAIN: And THAT'S why."
    effects: {cover: 0}
  - key: b
    label: "Cough."
    tag: deflect
    line: "CASH: —(cough) —ugh. Dust."
    reply:
      - "CAPTAIN: (looking at him) You said 'uncle'."
      - "CASH: I said 'ugh'."
      - "CAPTAIN: (holding his gaze for a long second) ...Bad dust out here."
    effects: {cover: -5}
```
(No confess option: confession is reserved for Hard Questions scenes, bible 6.6.)

> **CAPTAIN:** *(reading the signature over his shoulder; very quietly)* Harrowgate. *(She closes the ledger with a soft, final sound, and for a moment says nothing at all. Then, briskly:)* Take the Directors' purse. Leave the wages in the box. We'll drop it at the depot steps for the men.

### 7. The wages (honor choice)
**[DEACON rides down to the creek and looks at the bundle of envelopes. He picks one up. He reads the
name. He doesn't say anything.]**

> **LETTIE:** Depot steps? Company'll just "find" it and keep it. Docked for the days it was lost.
> **DEACON:** *(quietly)* She's right.
> **CAPTAIN:** Then what do you want me to do, Deacon? Ride into Mile 40 and hand them out?
> **DEACON:** *(looking at Cash, not her)* I didn't say anything.

```choice
id: ch1_wages_of_sin.wages
prompt: "(Three hundred and seventy-six dollars of other men's wages. Deacon is looking at you.)"
witnesses: [chr_captain, chr_deacon, chr_lettie, chr_hen, chr_nell]
options:
  - key: a
    label: "Ride them to Mile 40."
    tag: kind
    line: "CASH: I'll take 'em to Mile 40. Myself."
    reply:
      - "CAPTAIN: You'll be seen."
      - "CASH: I'll be seen giving forty men their pay. Let 'em describe that to the sheriff."
      - "DEACON: (a long breath out, eyes closed) ...Thank you, son."
    effects: {honor: 10, loyalty: {chr_deacon: 2, chr_captain: 1}, flags_set: [wages_delivered]}
    goto: mile_40
  - key: b
    label: "Leave them on the depot steps."
    line: "CASH: Captain's plan. Depot steps."
    reply:
      - "CAPTAIN: Depot steps."
      - "DEACON: (putting the envelope back, carefully) Depot steps."
    effects: {honor: 2, flags_set: [wages_depot]}
  - key: c
    label: "Keep them."
    tag: cruel
    line: "CASH: The men work for the H.T. It's all H.T. money."
    reply:
      - "(Silence at the creek.)"
      - "NELL: (looking at her boots) ...That's a lot of money."
      - "CAPTAIN: (slowly) That's not the job we planned."
      - "CASH: It's the job we did."
      - "DEACON: (handing him the bundle, not meeting his eye) Then you carry it."
    effects: {honor: -10, money_usd: 60, loyalty: {chr_deacon: -2, chr_captain: -1, chr_virgil: 1}, flags_set: [wages_kept]}
```
- If `wages_kept`, Virgil enters $376 in the ledger with visible joy, and Cash's personal share is $60.

### 8a. Mile 40 (only if `wages_delivered`)
- Ride 4 km east to the track camp alone. Forty men stop work and watch a stranger ride in with a
  company strongbox. Their foreman, **Patrick Brennan**, a broad man with a sledgehammer, walks out.
> **BRENNAN:** That's the paymaster's box.
> **CASH:** It's your pay.
> **BRENNAN:** *(not moving)* Who's paying us?
> **CASH:** The H.T.
> **BRENNAN:** *(a long look)* ...Since when?
- Cash hands out envelopes (prompt `[GIVE]` to five named men, then the foreman takes the rest). A man
  named **Novak** counts his twice and laughs.
> **BRENNAN:** You're one of Thorne's lot. The Particulars.
> **CASH:** Never heard of 'em.
> **BRENNAN:** *(putting on his hat)* Me either. *(louder, to the men)* Nobody's heard of 'em, boys!
> **MEN:** *(back to work, cheerfully)* Never heard of 'em!
- Sets flag `mile40_friendly` (track workers help in Chapter 7's Union Terminal and the People's Line
  ending).

### 8b. Return to camp
- At camp, Virgil counts the Directors' purse at his crate.
> **VIRGIL:** Three hundred. Exactly. *(He frowns.)* We're four dollars short.
> **CAPTAIN:** It was exactly three hundred, Virgil. You just said.
> **VIRGIL:** Short of what I *hoped*.

**Mission complete.**

---

## Fail conditions
| Trigger | Result |
|---|---|
| Cash downed | Standard death/fail; restart at Objective 4. |
| Coach reaches the creek bridge with the strongbox and the player more than 200 m behind | Fail: "The paymaster got away. Somewhere, a man is docked." Restart at Objective 5. |
| Player shoots a gang member deliberately (3+ hits) | Fail: "The Grim Particulars don't shoot each other. Usually." |

## Optional and ambient lines
- **DEACON** (riding home, if `wages_delivered`): "Hot summer in '79. I'll tell you the end of that story one day."
- **CAPTAIN** (if `wages_kept`, at the fire): "We take from the company. That's the line, Cash. You stepped on it."
- **HEN** (riding home, any branch): "Driver stopped for you like you were a gentleman hailing a cab." *(only if option c of stop_the_coach)* "Funny."

## Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Stop the coach: fire / stand and deliver / hand | +1 / -2 / -5 | |
| Habit Check: "shareholders" (refined) | -2 | |
| Uncle: Sam / cough | 0 / -5 | |
| Wages: Mile 40 / depot / keep | | +10 / +2 / -10 |

## Rewards
- $300 to camp ledger (Directors' purse). Cash's personal share: $25 (or $60 if wages kept).
- Looting unlocked (bodies, containers, strongboxes).
- Flags: `wages_delivered` / `wages_depot` / `wages_kept`; `mile40_friendly`.
- Cash's revolver jams on the final shot of the fight (scripted, cosmetic): sets up `ch1_fine_craftsmanship`.
  Cash: "...Jammed." Lettie: "Fancy guns. Fancy problems."
