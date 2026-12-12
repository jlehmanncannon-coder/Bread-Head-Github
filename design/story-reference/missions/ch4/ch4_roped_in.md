# ch4_roped_in: Roped In

| Field | Value |
|---|---|
| Chapter | 4, mission 11 of 14 (new; slots after `ch4_mabels_wedding`, before `ch4_hard_currency`) |
| Giver | none (Lettie invites him ice fishing; the agency interrupts) |
| Start | Frostbite Tarn, a frozen lake under the Hollerhorn ice fall, 1.5 km above camp |
| Prerequisites | `ch4_mabels_wedding` |
| Unlocks | `ch4_hard_currency` |
| Gang present | Lettie |
| Teaches | **ice fishing** (auger, jig, line feel), **ice-fall climbing** (axe and crampon traversal), **rope-team combat** (fighting while roped to three people), **haul systems** (a pulley rescue minigame) |
| Length | 18 to 22 minutes |
| Reason to exist | The chapter keeps asking who Cash can trust. This mission makes him trust his pursuers with his life, on a rope, in front of the one gang member who will never suspect him. It gives the agency its most heroic and most ridiculous moment before the mine, and it gives Lettie a quiet scene before the Glory Hole splits the gang. |
| Best laugh | Agent Fieldfare, roped to Cash and holding him on the edge of a crevasse: "Plunkett does not shoot, sir. But we are permitted to belay." |

---

## Part 1: The tarn

**[EXT. FROSTBITE TARN, early afternoon. A flat white plate of ice ringed by black rock. Above it,
the Hollerhorn ice fall: a frozen river of blue seracs tumbling down from the high glacier. LETTIE
is already on the ice, sitting on an upturned bucket beside a hole, a short jigging rod in her mitten.
A second bucket beside her. A second hole, not yet drilled.]**

> **LETTIE:** You're late.
> **CASH:** You didn't say a time.
> **LETTIE:** I said "after the wedding". You've been late since the wedding. *(beat)* Drill your own hole.

### 1. Ice fishing (tutorial)
- `[AUGER]` (hold and turn; a resistance meter: don't force it or the bit binds). Lettie watches him do
  it badly.
> **LETTIE:** You turn it like you're winding a clock.
> **CASH:** How should I turn it?
> **LETTIE:** Like you're angry at the lake.
- `[JIG]`: a rhythm of small lifts. Line tension feedback (controller vibration / an on-screen
  quiver). A bite is a faint double tick; `[SET]` within 0.4 s. Fish: lake trout and Hollerhorn char
  (nature agent's species list).
- `[HABIT CHECK: refined (hold the little jig rod like a fly rod: wrist cocked, forefinger along the grip, as taught by a ghillie on a private river) / rough (grip it in your fist like Lettie does) | -2, witness: chr_lettie]`
> If **refined**: **LETTIE:** *(watching)* You're holding it like it's going to make a speech.
> **CASH:** Better feel.
> **LETTIE:** For what? It's a stick with string on.
> If **rough**: **LETTIE:** *(approving)* There. Now you look like a man who wants to eat.
- **Score.** Lettie counts fish on her hat band, under the shooting score.
> **LETTIE:** Fish: one to nothing. Shooting: forty-four to forty-three. *(beat)* Don't say it.
> **CASH:** Forty-three to forty-four.
> **LETTIE:** I said don't say it.

### 2. The talk
- After the player lands two fish (or after 3 minutes), a scripted lull. No bites. The wind drops. The
  ice ticks. Lettie talks without looking at him.
> **LETTIE:** Pa used to take me on the river. Summer, not ice. He'd fish and I'd read the labels on his bottles. *(beat)* Only thing he ever gave me to read.
> **CASH:** You read well.
> **LETTIE:** *(sharp)* Who says I read at all?
> **CASH:** *(careful)* You read the wanted posters out loud at camp. All the long words.
> **LETTIE:** *(after a while)* Pratt does the long words.
> **CASH:** Pratt *says* the long words. You *read* them.

**[She doesn't answer. She jigs her line. Then:]**

> **LETTIE:** If you could go anywhere. Anywhere at all. Money no object. *(a small snort)* Since you've got none.

```choice
id: ch4_roped_in.anywhere
prompt: "LETTIE: If you could go anywhere. Money no object."
witnesses: [chr_lettie]
options:
  - key: a
    label: "Here."
    tag: kind
    line: "CASH: (looking at the ice, the black rock, her) Here."
    reply:
      - "LETTIE: (a short, surprised laugh) It's freezing."
      - "CASH: I know."
      - "LETTIE: There's nothing here."
      - "CASH: (beat) There's fish."
      - "LETTIE: (quietly, after a while, looking at her line) ...Yeah. There's fish."
    effects: {loyalty: {chr_lettie: 2}, flags_set: [lettie_here]}
  - key: b
    label: "Paris."
    tag: refined
    line: "CASH: Paris. In April. There's a café by the river where they bring you the bread before you ask."
    reply:
      - "LETTIE: (staring at him) That's very specific."
      - "CASH: Read it in a book."
      - "LETTIE: What book?"
      - "CASH: (beat) ...One with a café in it."
      - "LETTIE: (going back to her line, smiling a little) Liar. You've never read a book in your life. (beat) Take me, if you ever go. I'll read the menus."
    effects: {cover: -2, loyalty: {chr_lettie: 1}}
  - key: c
    label: "Somewhere nobody knows me."
    tag: half_truth
    line: "CASH: Somewhere nobody knows who I am."
    reply:
      - "LETTIE: (frowning) Nobody knows who you are now, Cash. Your name's a luggage tag."
      - "CASH: Then I'm already there."
      - "LETTIE: (not satisfied, letting it go) Hm."
    effects: {loyalty: {chr_lettie: -1}}
```
- Lettie never becomes suspicious (bible 6.1). Her "That's very specific" is a lampshade, not a
  Cover event beyond the listed delta.

---

## Part 2: A polite cry

**[From high above, faint, perfectly enunciated, carried down the ice fall:]**

> **VOICE** *(far off)*: Hallooo. *(beat)* Excuse me. *(beat)* So sorry to bother you. *(beat)* Hallo?
> **LETTIE:** *(rifle already up, scanning)* Somebody's up on the ice fall.
> **CASH:** *(very still)* That's a Plunkett voice.
> **LETTIE:** How can you tell?
> **CASH:** It apologised for shouting.

- Through Lettie's scope (`[LOOK]`): three figures in dove-grey greatcoats and pale wool balaclavas,
  roped together, on a steep slope of blue ice 300 m above. One is gone from sight: the rope runs from
  the middle figure straight down into a black crack. The other two are face-down on the ice, ice axes
  buried, sliding by inches. Beside them, a picnic hamper and a folded banner: ALPINE PICNIC.
> **LETTIE:** They're going to go in. All three.
> **CASH:** *(standing, already moving)* Not today.
> **LETTIE:** Cash. They're *agents*. They hunt— *(she stops; she doesn't know who they hunt)* —folk.
> **CASH:** They hunt polite. *(beat)* Cover me.

---

## Part 3: The ice fall

### 3. Climb (traversal)
- **Mechanic.** Ice axe and crampons from the agents' cache at the foot of the fall (a neat stack with
  a luggage label: *For the Gentleman, should he require them.*). Climbing uses two-handed axe placement
  (left/right inputs; bad placements shear), crampon kicks, and short rests on ledges. Wind gusts. A
  serac collapses to the left halfway up (scripted; a dodge prompt).
> **LETTIE** *(over the ice, from the tarn, through cupped hands)*: Left! LEFT! The big blue one's leaning!
- At the top, the scene: **AGENT CLARISSA FIELDFARE**, 40s, head of the Plunkett Alpine Division,
  flat on the ice with her axe buried to the head, the rope running taut from her harness to the
  crevasse. **AGENT EUPHRASIA NUTHATCH**, 20s, beside her, doing the same, very pale. Down in the crack,
  hanging three metres below the lip, **AGENT CYRIL TEAL**, upside-down, holding his hat on.

> **FIELDFARE:** *(not moving, not looking up, completely calm)* Good afternoon, sir. Agent Clarissa Fieldfare, Plunkett National Detective Agency, Alpine Division. Thank you for coming. We'd stand, but.
> **CASH:** What happened?
> **FIELDFARE:** We were positioned above the tarn to drop a net at sunset. Agent Tuttle's theme. *(nodding at the hamper)* She's in Pickaxe returning a cake. *(beat)* Agent Teal stepped on a snow bridge.
> **TEAL** *(from the crevasse, muffled)*: It looked *very* solid!
> **NUTHATCH:** *(through gritted teeth)* It looked like *snow*, Cyril.

### 4. Haul Teal out (rescue minigame)
- Build an anchor: drive two of the agents' snow stakes (`[DRIVE]`, timing), clip the rope. Fieldfare
  and Nuthatch can then let go and get up. Rig a pulley haul (three-to-one), and haul in rhythm with the
  agents (`[HAUL]` on Fieldfare's call; pulling off-rhythm slips the rope back).
> **FIELDFARE:** And— heave. *(beat)* And— heave. *(beat)* Agent Nuthatch, you are pulling on the beat of a waltz.
> **NUTHATCH:** It's the only rhythm I know, ma'am.
> **CASH:** *(automatically, hauling)* It's in three. Haul on the one.
> **FIELDFARE:** *(after a beat)* ...Quite right, sir.
- Teal comes over the lip, hat still on, and lies on his back on the ice.
> **TEAL:** Thank you, sir. I'd like to say I'd have managed.
> **CASH:** Would you?
> **TEAL:** No, sir. But I'd like to say it.

### 5. Discretion (in front of Lettie)
**[LETTIE arrives, puffing, at the top of the fall, rifle slung. The three agents straighten and,
instantly and in perfect unison, become extremely discreet.]**

> **FIELDFARE:** *(to Lettie, with a small bow)* Madam. We are much obliged to your... *(the tiniest pause)* ...companion. The gentleman.
> **LETTIE:** "The gentleman"?
> **NUTHATCH:** *(hastily)* It's what we call everyone, madam.
> **TEAL:** *(at the same moment)* It's what we call fishermen.
> **LETTIE:** *(looking at Cash, his frozen eyebrows, his torn coat, a fish still hanging from his belt)* He can't even fish. *(to the agents)* Who do you think he is?
> **FIELDFARE:** *(gravely)* Agent's Handbook, rule two, madam. Discretion is a courtesy owed to all parties.
> **LETTIE:** *(to Cash, completely unbothered)* They think you're somebody.
> **CASH:** Everybody's somebody.
> **LETTIE:** Not *you*. You're just Cash.

---

## Part 4: Ironside

**[A crack from below, sharp. A puff of ice bursts off a serac a metre from Fieldfare's head. On the
moraine at the foot of the fall, grey coats: IRONSIDE. Five riflemen, and SERGEANT GAULT, limping,
with a field glass.]**

> **GAULT** *(through a speaking trumpet)*: Calloway! Benches! Tables! And now you're on a *glacier*! *(beat)* Accidents happen on glaciers! Lots of 'em!
> **FIELDFARE:** *(cold)* Ironside. They're shooting the seracs, sir. They want the ice to come down. On all of us.
> **CASH:** Then we go down first.
> **FIELDFARE:** We're still roped, sir.
> **CASH:** Then we go down together.

### 6. Rope-team fight (combat set piece)
- **Mechanic.** Cash and the three agents are on one 40 m rope. Cash can move freely up to the rope's
  slack; beyond it he drags the nearest agent. The agents won't shoot (handbook) but they will **belay**:
  when Cash leans out over an edge or steps onto a steep pitch to get a firing angle, `[CALL BELAY]`
  makes the nearest agent drop and anchor, letting Cash hang out over the drop and shoot two-handed.
> **FIELDFARE:** Plunkett does not shoot, sir. But we are permitted to belay.
- **Hazards:** Ironside fire at the big seracs. Each serac has a crack meter; when it fills, it
  topples. Cash can shoot the Ironside men off the moraine, or shoot **their** cover (frozen boulders
  that shatter), or use FOCUS to shoot falling ice so it breaks before it reaches the rope team.
- **Lettie** fights from a rock spur, free of the rope, and is lethal. Her barks:
> **LETTIE:** Forty-five.
> **LETTIE:** Forty-six. Are you counting? You're not counting.
> **LETTIE:** These ones don't count. They're *grey*. Grey's practice.
- **Agents' barks while belaying:**
> **NUTHATCH:** Belay on! *(beat)* Sir, you are much heavier than you look.
> **TEAL:** Sir, if you fall, may I say on the record it was a pleasure?
> **FIELDFARE:** Agent Teal, nobody is falling. That's an order. And it's in the Handbook. *(beat)* Somewhere.
- **Descent.** When Ironside's fire slackens, the team descends a gully on the rope, Cash leading.
  Gault's last trick: a stick of dynamite thrown onto the ice above them. Timed `[SHOOT]` to detonate it
  in the air (Lettie can do it if the player misses; she says "forty-seven" and doesn't explain).
- Ironside retreat down the moraine. Gault, last to go:
> **GAULT:** You saved *Plunketts*. *(genuinely baffled)* They're trying to *catch* you.
> **CASH:** They're trying to catch me *alive*.
> **GAULT:** *(spitting)* Well. That's a matter of opinion.

---

## Part 5: The invitation

**[EXT. THE TARN SHORE, dusk. The rope team stands on flat ground at last. The agents are coated in
frost, swaying slightly. FIELDFARE opens a dispatch case. Inside, frozen solid in a block of ice, is an
engraved card. She chips at it with her axe, carefully, for some time.]**

> **FIELDFARE:** *(chipping)* Agent's Handbook, rule three, sir. An invitation must precede every apprehension.
> **CASH:** You're going to apprehend me.
> **FIELDFARE:** *(chipping)* We are, technically, all roped to you, sir.
> **TEAL:** *(looking down at the rope, then up)* Oh. We are, aren't we.
> **FIELDFARE:** *(freeing the card, presenting it on the flat of the axe head)* "The Plunkett National Detective Agency requests the pleasure of your company at an Alpine Picnic, to be followed by the Grand Continental Railway Convention." *(beat)* The picnic is cancelled. The Convention isn't.
> **LETTIE:** *(off to the side, not hearing the words, only seeing a card on an axe)* Are they arresting you for *fishing*?

```choice
id: ch4_roped_in.rope
prompt: "FIELDFARE: We are, technically, all roped to you, sir."
witnesses: [chr_lettie]
options:
  - key: a
    label: "Cut the rope."
    tag: rough
    line: "(CASH takes out his knife and cuts the rope at his harness. The cut end falls in the snow between them.)"
    reply:
      - "FIELDFARE: (looking at it, then at him, with something like respect) Understood, sir. We'll be along. Not tonight. (beat) We're very cold."
      - "NUTHATCH: (to Teal, whispering) Is that allowed?"
      - "TEAL: (whispering) He's the client. Everything he does is allowed. That's the problem."
    effects: {cover: 1}
  - key: b
    label: "Glissade down. All of us."
    line: "CASH: (sitting down on the snow slope above the tarn, rope still tied) Sit down, all of you. Feet first. Hold on to the rope."
    reply:
      - "(The four of them slide down the last snow slope to the tarn in a line, like a train, at alarming speed. CASH steers with his heels. The agents scream politely. At the bottom, CASH rolls off and cuts the rope; the three agents continue, roped together, out across the ice of the tarn and into a snowbank on the far side.)"
      - "FIELDFARE: (from the snowbank, upside down) Thank you, sir! Lovely line!"
      - "LETTIE: (sliding down behind on her bucket, grinning for the first time all day) Do that again."
    effects: {loyalty: {chr_lettie: 1}, flags_set: [glissade_train]}
  - key: c
    label: "Build them a fire."
    tag: kind
    line: "CASH: (unclipping, crouching, gathering the hamper's kindling) Nobody's apprehending anybody until they can feel their hands. Sit."
    reply:
      - "(CASH lights a fire on the shore. He does it fast, first match. LETTIE notices that. The agents sit round it in a steaming row.)"
      - "LETTIE: (sitting beside him, low) We're having a picnic with Plunketts."
      - "CASH: Alpine Picnic. It was on the banner."
      - "FIELDFARE: (warming her hands, quietly, so only Cash hears) Sir. A courtesy, for a courtesy. The Glory Hole's Number Nine adit is sealed on the company maps. It isn't sealed. We came in that way to set the net. (beat) Should you ever need to leave a mine in a hurry."
      - "LETTIE: (louder) What's she saying?"
      - "CASH: Fishing tips."
    effects: {cover: -5, honor: 5, flags_set: [fieldfare_route]}
```
- In all branches the agents do not attempt capture: they are spent, and Handbook rule one forbids
  harming the client, which, roped together on ice at dusk, they judge they might. (If the player has
  `glissade_train`, they are also in a snowbank.)
- Fire-lighting note: if the player chose option c, Cash lights a fire with one match. This is a
  deliberate payoff of `ch4_cold_comfort`. Lettie, if `lettie_here`, says: "You used to be bad at that."
  **CASH:** "I had a cold night to practise."

### 7. Walk home
**[EXT. TRAIL DOWN TO FROSTBITE RIDGE, night. Cash and Lettie, rods over their shoulders. The fish
on Cash's belt is frozen solid.]**

> **LETTIE:** You climbed an ice fall for three people who'd put you in a sack.
> **CASH:** A nice sack.
> **LETTIE:** Why?
> **CASH:** *(long pause)* Somebody's got to trust somebody, Lettie. Up here. Down there. *(nodding toward the dark shape of the Glory Hole across the valley)* Wherever we're going.
> **LETTIE:** *(after a while)* I'd have gone up for you. *(beat)* Don't make it a thing.
> **CASH:** Wasn't going to.
> **LETTIE:** *(touching her hat band)* Fish: three to two. Shooting: forty-seven to forty-four. *(beat)* The grey ones count, actually. I've decided.

**Mission complete.**

---

## Fail conditions
| Trigger | Result |
|---|---|
| Cash falls on the ice fall while unroped (Part 3) | Death fail; restart at the last ledge. |
| A serac falls on the rope team | Fail: "The ice came down. Nobody was delivered anywhere." Restart at Objective 6. |
| Cash cuts the rope during the fight | The agents are left exposed; if any is hit, fail (the agency's members are not to die in this game). A prompt warns before the knife works mid-fight: *Cut loose? They can't get down without you.* |
| Cash shoots an agent | Blocked. |

## Optional and ambient lines
- **NUTHATCH** (during the haul): "Ma'am, is this in the Handbook?" **FIELDFARE:** "Everything is in the Handbook, Agent Nuthatch. Some of it is in the appendix."
- **TEAL** (if spoken to on the shore): "I've been with the agency four years, sir. This is my first crevasse. I hope it's my last. I'll write it up either way."
- **FIELDFARE** (if spoken to on the shore): "The Alpine Division is three people, sir. It was four. Agent Sandpiper retired to the plains. He said he'd had enough of up."
- **GAULT** (heard from the moraine, to his men): "Who saves a Plunkett? Who *does* that?" **IRONSIDE MAN:** "Polite people, Sergeant." **GAULT:** "I'll polite him."
- **LETTIE** (at camp, to Pratt, if `fieldfare_route`): "Cash made a picnic for the Plunketts." **PRATT:** "Fraternising with the enemy! As the Romans said: *keep your friends close, and your enemies...* (beat) *...cold*." **LETTIE:** "That's not Roman." **PRATT:** "It's *Alpine*."
- **DEE** (at camp, receiving the frozen fish): "This fish has seen things." **CASH:** "It's seen Plunketts." **DEE:** "Then it goes in the stew. It's earned it."

## Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Habit Check: fly-rod grip (refined) | -2 | |
| Anywhere: here / Paris / nobody knows me | 0 / -2 / 0 | |
| Rescue the rope team (completed) | | +5 |
| Rope: cut / glissade / fire | +1 / 0 / -5 | 0 / 0 / +5 |

## Rewards
- Ice fishing unlocked at all frozen lakes; **Lettie's spare jigging rod**.
- **Plunkett ice axe and crampons** (climbing gear; unlocks ice-fall routes across the Hollerhorns).
- Fish for camp (donate to Dee).
- Flags: `lettie_here`, `glissade_train`, `fieldfare_route`.

## Notes for builders
- `fieldfare_route` is an optional hint for `ch4_glory_hole`: a chalk Plunkett eye mark at the Number Nine
  adit gives a slightly safer exit for the stage-5 flooded workings. It must never change the outlined
  cave choice (`cave_saved`) or its consequences. Without the flag the outlined route plays as written.
  Mr. Quiet's carved invitation in the Glory Hole is unaffected; if `fieldfare_route`, the RSVP card has a
  second line in a different hand: *With the Alpine Division's compliments.*
- The rope is a chain of 8 to 10 rigid segments with distance constraints, not a full cloth/rope sim.
  Agents are rope anchors with three states: walking, belaying (fixed point), dragged. Keep the slack
  readable with a coloured rope (dove grey, naturally).
- Agents in this mission are non-combatants and non-capturers. They are not a systemic Tuttle team;
  disable systemic capture AI for them.
- The three new agents follow bible naming rule 5 (bird surnames, soft first names).

## New named characters
| id | Name | Role | Region / location | Voice note | First appears |
|---|---|---|---|---|---|
| `chr_clarissa` | Agent Clarissa Fieldfare | head of the Plunkett Alpine Division | Hollerhorn ice fall / Frostbite Tarn | Utterly calm at the edge of a crevasse; quotes the Handbook's appendix; "We are permitted to belay." | `ch4_roped_in` |
| `chr_euphrasia` | Agent Euphrasia Nuthatch | Plunkett Alpine Division, junior | same | Pale, game, hauls in waltz time because it's the only rhythm she knows | `ch4_roped_in` |
| `chr_cyril` | Agent Cyril Teal | Plunkett Alpine Division; fell in the crevasse | same | Upside-down, holding his hat on, scrupulously honest about his own uselessness | `ch4_roped_in` |
