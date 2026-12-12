# ch3_flume_ride: The Flume

★ **Traversal set piece: the flume ride.**

| Field | Value |
|---|---|
| Chapter | 3, mission 3 (of the 10 outlined in `plot.md`) |
| Giver | none (agency ambush). Pretext errand from the Captain: "Get me a look at Widowmaker from high ground." |
| Start | the flume head on Gallows Ridge, 400 m above Splinter; ends at the catch pond below the great sawmill |
| Prerequisites | `ch3_company_town` |
| Unlocks | `ch3_the_timetable` |
| Gang present | Pip (rides up with Cash; sent down with Biscuit to meet him at the bottom) |
| Teaches / showcases | high-speed traversal on a log (lean, duck, jump between flume channels), **shooting ropes** at speed, agency evasion (Lasso Brigade, Tangle pips from `ch1_cordially_invited`), a timed FOCUS shot |
| Length | 12 to 16 minutes (the ride itself: about 3 minutes at speed, longer with fails) |
| Reason to exist | The chapter's mid-point spectacle and the agency's escalation: Mabel has stopped chasing Cash and started *catering* him. Puts Pip, the Cover hazard who reads everything aloud, at the bottom of the hill under a banner. |
| Best laugh | Mabel, sailing past on a log: "Lovely form, Mr. Harrowgate! Knees soft!" |

## Locations
- **The flume head:** a timber trestle-tower at the top of Gallows Ridge where a dammed creek feeds a
  V-shaped wooden trough 1.2 m wide. A gatehouse with a lever, a stack of logs, a sorting deck.
  View: the whole Whisperpines, and to the north-east, through fog, the black thread of the
  **Widowmaker Trestle** over the gorge.
- **The flume:** 2 km of trough on trestles from 2 m to 40 m high. Sections, top to bottom:
  1. **The Glide** (gentle, straight; tutorial).
  2. **The Switchbacks** (three tight bends on high trestles; lean or fly out).
  3. **The Fork** (the flume splits in two parallel channels for 300 m; jump between them).
  4. **The Throat** (a tunnel bored through a granite knuckle; dark; duck under cross-beams).
  5. **Hoyle's Drop** (the flume ends over a 12 m waterfall into the upper millrace).
  6. **The catch pond** below the sawmill, where Pip waits with the horses.

---

## Opening

**[The flume head, morning. Fog below, sun above. CASH and PIP ride up the switchback trail. PIP talks
the whole way.]**

> **PIP:** Captain says the Comet's the biggest job ever. Bigger than the mail. Bigger than your mother's—
> **CASH:** *(sharply)* My what?
> **PIP:** Your mother's house? No. That rich lady's house. The ball. I said it wrong. *(beat)* Why'd you go all stiff?
> **CASH:** Saddle sore.

**[At the gatehouse: ZILLAH HOYLE, 71, flume tender, in a man's oilskin and a sun bonnet, sitting on a
log with her boots in the trough, eating an apple.]**

> **ZILLAH:** Morning. You're not loggers.
> **CASH:** Sightseers.
> **ZILLAH:** Nobody climbs Gallows Ridge to see sights. They climb it to see *one* sight. *(nods north-east)* Widowmaker. Railroad's pride. Six hundred metres of trestle and every one of them built by a man who's dead now. *(bites apple)* You robbers?
> **PIP:** *(instantly)* Yes.
> **CASH:** *(same instant)* No.
> **ZILLAH:** *(chewing)* Good. I hate that trestle.

### 1. Get the look (spyglass)
- Climb the tower ladder. **[SPYGLASS]** prompt: frame the Widowmaker Trestle (Captain's errand). Three
  points of interest ping as the player frames them: the trestle switch at the north end, the logging
  spur that branches off it, a water tank. (*These are the exact beats the Comet uses: switch, spur,
  tank. Builders: tag them so the Captain's map table updates.*)
- While Cash is up the ladder, Zillah tells Pip to take the horses down the mule trail to the catch
  pond ("Long way round for horses. Your friend'll be there before you. Water's quicker than legs.").
> **CASH:** *(calling down)* Pip. Biscuit. Catch pond. Don't take your eyes off her.
> **PIP:** I never take my eyes off her! She's the shiniest thing in the Territory!
> **CASH:** *(quietly)* Muddy her on the way.
> **PIP:** What?
> **CASH:** Nothing.

### 2. The Brigade arrives
**[CASH comes down the ladder. The gatehouse is decorated. In the ninety seconds he was up the tower,
someone has hung garlands of pine boughs and pine cones from every beam, laid a checked cloth on the
sorting deck, and set out a picnic of trout and wild strawberries. Six PLUNKETT AGENTS in red plaid
flannel over their dove-grey waistcoats, with bow ties, stand in a semicircle holding lassos. At the
centre, AGENT MABEL TUTTLE, in a plaid sash, with a speaking trumpet carved from birch bark.]**

> **MABEL:** Good morning, Mr. Harrowgate! Today's theme is *Rustic Woodland!*
> **AGENT EDMUND LINNET:** *(stepping forward with a clipboard)* Pine-cone centrepieces, ma'am. As requested.
> **MABEL:** Thank you, Edmund. *(to Cash)* Everything you see is locally sourced! Except the agents! We're from Grand Terminus!
> **CASH:** Agent Tuttle.
> **MABEL:** You *remembered!* Winsome, he remembered!
> **AGENT WINSOME TEASEL:** *(writing on a card)* Remembered. Noted. Seating chart updated.
> **ZILLAH:** *(still on her log, still eating the apple)* They came up the back way an hour ago. Asked me not to say. Very polite. Brought me a pie.
> **CASH:** You took a pie from the agency.
> **ZILLAH:** It's a good pie.

```choice
id: ch3_flume_ride.greeting
prompt: "MABEL: Shall we walk down together? There's a carriage at the bottom. And a cake."
witnesses: []
options:
  - key: a
    label: "Compliment the decorations."
    tag: refined
    line: "CASH: (looking round, despite himself) ...The pine cones are very well done."
    reply:
      - "MABEL: (hand on heart) Oh. Oh, Mr. Harrowgate. Winsome did those. Winsome, he likes the pine cones."
      - "WINSOME: (not looking up, but pink) Noted."
      - "MABEL: For that, you get a head start. (beat) Of three seconds. One."
    effects: {flags_set: [complimented_mabel]}
  - key: b
    label: "Ask about the cake."
    line: "CASH: What kind of cake?"
    reply:
      - "MABEL: Hazelnut, with a forest of little sugar pines on top, and a tiny you, in sugar, on a tiny horse."
      - "CASH: Is the tiny me getting on a tiny train?"
      - "MABEL: (delighted) You looked at the cake!"
    effects: {}
  - key: c
    label: "Run for the flume."
    tag: rough
    line: "(CASH doesn't answer. He sprints for the stack of logs at the flume gate.)"
    reply:
      - "MABEL: Oh, he's running! Lovely! Ropes, everyone!"
    effects: {}
```

### 3. Get onto a log (escape on foot)
- The agents fan out; lassos fly (the **lasso struggle** mechanic and **Tangle pips** from
  `ch1_cordially_invited`: 3 pips or one unbroken lasso = Plunketted).
- The only exit is the flume. Zillah, on her log, does not get up.
> **ZILLAH:** *(pointing her apple core at the lever)* Gate's that one. Log's that one. Lean *into* the bends, not away. And duck in the Throat. Everybody forgets the Throat.
> **CASH:** How do you stop?
> **ZILLAH:** You don't. That's the fun.
- **[PULL GATE]**, **[MOUNT LOG]**. The log drops into the trough. The water takes it. Speed climbs to
  15 m/s within 6 seconds.

### 4. The ride
**Controls** (traversal team decides final mapping): lean left/right (affects speed through bends and
risk of leaving the trough), crouch/duck, jump (to an adjacent log or channel), aim and fire (one-handed
revolver; aim sway rises with speed). The log has a balance arc like birling (`ch3_splinter`); Cash's
balance advantage carries over.

**Pursuit:** four agents launch their own logs behind him. Each agent carries a lasso; at range they
throw, and a lasso that lands on Cash's log starts a tow-struggle (the agent tries to haul his log to a
stop against their own braking pole). **Shoot the rope** to break it (a rope target appears as a
highlighted line; hitting it snaps it). Ropes can also be shot pre-emptively in the agent's hands.

**The string trio:** on a raft in the parallel channel at The Fork, the **Ferrand String Trio**
(cello, viola, violin; contracted, not agents) floats alongside, playing a woodland air. They are a
moving obstacle and a gag; shooting near them makes the music stop and resume, offended.

#### 4a. The Glide
> **MABEL:** *(on a log of her own, upright, perfectly balanced, sash streaming, sailing past him on the left)* Lovely form, Mr. Harrowgate! Knees soft!
> **CASH:** *(white-knuckled)* How are you standing up?
> **MABEL:** Three state fairs, Mr. Harrowgate! I've ridden worse than a log! I've ridden a *Tuesday!*
- Tutorial prompts: lean, crouch. Mabel is not hostile here; she is escorting. She drops back to let the
  others work. "Edmund! You're up!"

#### 4b. The Switchbacks
- Three bends on 30 m trestles. Lean into each bend or fly off the trough (fall = Plunketted
  instantly: agents below hold a **net strung between two trestle legs**, labelled with a little
  painted sign, *CATCHMENT*).
- **AGENT EDMUND LINNET** (lasso, on his log): "Apologies in advance, sir! I've been practising on a fence post! The fence post is now in Grand Terminus!"
- **AGENT HUBERT WAGTAIL** (lasso): "Agent Wagtail, sir! First day on the Brigade! Please hold still, I'm told it helps!"
- **Cash barks while riding:** "Lean in. Lean in. *Lean in.*" / "No. No. No-no-no— yes." / (in French, under his breath, on the third bend) "Mon Dieu, mon Dieu, mon Dieu."

#### 4c. The Fork
- The flume splits into two channels 3 m apart. The trio's raft is in the right channel; Mabel moves
  to the right channel too and conducts them with her trumpet.
> **MABEL:** Ladies! The *woodland* theme, please! From the top!
> **MISS ODILE PETTIGREW:** *(cello, deadpan, sawing away)* We are *at* the top, Mrs. Tuttle. We are going *down.*
- A fallen tree blocks the left channel ahead. Cash must **[JUMP]** to the right channel, between the
  trio's raft and an agent's log. Landing on the trio's raft is allowed (and best): Cash lands among
  them, they keep playing, and Odile, without missing a bar, says:
> **ODILE:** Good morning. You're on my bow arm.
- `[HABIT CHECK: refined (apologise to the cellist and tip his hat before jumping back to his log) / rough (just jump) | 0 (no gang witnesses)]` If refined, Odile: "Thank you. Nobody ever apologises on a flume." *(Hidden flag `trio_charmed`: the trio appear at the Chapter 4 wedding and play Cash's exit music faster.)*
- **AGENT WINSOME TEASEL** (on the right channel, with a lasso AND a seating card): "Sir, if you'd just sit *here*— on my log— I've written your name—"

#### 4d. The Throat
- 90 m of dark tunnel. Cross-beams every 15 m at head height: **[DUCK]** on the audio cue (a hollow
  thunk as each beam passes overhead). Miss one and Cash is knocked off the log into the water, where
  he can climb back on within 4 seconds (or Plunketted). The agents' lanterns light the tunnel from
  behind in swinging gold.
- In the dark, a voice right beside him. MABEL is alongside again.
> **MABEL:** *(conversational, quiet)* Mr. Harrowgate. Your mother asks if you're eating. I told her you looked thin. She's sending a ham.
> **CASH:** I'm on a log, Agent Tuttle.
> **MABEL:** I know, dear. That's why I thought I'd mention it now. You can't walk away.
- Optional: if the player shoots out the agents' lanterns, the Throat goes black and every agent
  behind him crashes into a beam with a soft "Oof. Sorry. Oof." (Tangle pips reset.)

#### 4e. Hoyle's Drop and the banner
**[Daylight. The flume runs out over nothing. Below: a 12 m drop into white water, and beyond it the
calm catch pond under the sawmill. Across the pond, strung between two pines at head height, a
banner, four metres long, white with maroon letters: WELCOME HOME MR. HARROWGATE. On the bank, under
it, PIP, holding Biscuit (mostly mud now) and Hob's spare, looking up the falls, mouth open.]**

- **[CUTSCENE in slow motion, entering FOCUS automatically.]** Time slows. Fontcourt speaks.
> **FONTCOURT (V.O.):** In the air, young master, a gentleman has nothing to hold but his nerve. Hold it.
- Pip is turning, slowly, toward the banner. In 4 real seconds (FOCUS-slowed to about 12) he will be
  facing it.

```choice
id: ch3_flume_ride.banner
prompt: "(The banner. Pip is turning toward it.)"
witnesses: [chr_pip]
timer_s: 4
default: c
options:
  - key: a
    label: "Shoot it down."
    tag: refined
    line: "(CASH, in mid-air, falling, fires twice: one shot through each rope. The banner drops face-down into the pond and sinks. The second shot is the most beautiful pistol shot of the game so far, and the only witness is a twelve-metre waterfall.)"
    reply:
      - "FONTCOURT (V.O.): Bien."
      - "PIP: (turning just as the banner disappears) What was that? What did you shoot?"
      - "CASH: (surfacing) Bird."
      - "PIP: (looking up at the empty space between the trees) Big bird."
    effects: {flags_set: [banner_shot]}
    goto: landing
  - key: b
    label: "Ride straight through it."
    line: "(CASH steers the log off the lip, hits the pond, and the log bounds out of the water and straight through the banner. He surfaces wrapped in it, like a man in a toga made of bunting, the words twisted round him so that only some of the letters show.)"
    reply:
      - "PIP: (reading his chest) 'COME... HO... MR. HARR...' (beat) Who's Mister Harr?"
      - "CASH: (unwinding himself, grim) Nobody."
      - "PIP: Are you Mister Harr?"
      - "CASH: Do I look like a Mister Harr?"
      - "PIP: (looking at him, wrapped in maroon and white, dripping, with great dignity) ...Kind of."
    effects: {cover: -2, flags_set: [banner_worn]}
    goto: landing
  - key: c
    label: "Let Pip read it."
    line: "(CASH does nothing. He falls. The log falls. PIP, on the bank, finishes turning and reads the banner, out loud, slowly, at the top of his lungs, as he has been taught to read everything.)"
    reply:
      - "PIP: 'WELCOME. HOME. MISTER. HARROWGATE.' (he turns to Cash, who is surfacing) Cash! CASH! The Harrowgates are coming HERE!"
    effects: {cover: -10, flags_set: [pip_read_banner]}
    goto: pip_banner
```

**Label `pip_banner`** (only after option c).

```choice
id: ch3_flume_ride.different_harrowgate
prompt: "PIP: The Harrowgates are coming HERE! Why would they say welcome HOME?"
witnesses: [chr_pip]
condition: "flag(pip_read_banner)"
options:
  - key: a
    label: "Different Harrowgate."
    tag: half_truth
    line: "CASH: Different Harrowgate. Big family. They're all over. Like rabbits. Rich rabbits."
    reply:
      - "PIP: (thinking hard) So that one's coming home? To Splinter?"
      - "CASH: To a different home."
      - "PIP: (delighted) I bet he's got a castle. I bet the castle's got a moat. Cash, if we rob the Comet, can we rob the castle?"
      - "CASH: (wringing out his hat) One thing at a time."
    effects: {cover: 5}
  - key: b
    label: "It's a trap. For the gang."
    tag: blame
    line: "CASH: It's a trap, Pip. The railroad wants us to think the Harrowgates are coming so we'll stake out the wrong place. Oldest trick there is."
    reply:
      - "PIP: (eyes enormous) That's so CLEVER. Of them, I mean. And of you, for seeing it."
      - "PIP: I'm gonna tell the Captain."
      - "CASH: (too fast) Don't."
      - "PIP: Why not?"
      - "CASH: Because then they'll know we know."
      - "PIP: (whispering) Oh, that's even cleverer."
    effects: {cover: 5, honor: -1}
  - key: c
    label: "[Brood at the waterfall.]"
    tag: deflect
    line: "(CASH stands in the pond up to his waist and stares back up the waterfall with the long, wet, haunted look of a man who has seen a flume. Somewhere, a cello plays one sad note.)"
    reply:
      - "PIP: (quietly, respectfully) ...Was it bad up there?"
      - "CASH: You have no idea."
      - "PIP: (nodding, filing it away) He doesn't want to talk about it."
    effects: {cover: 2}
```

**Label `landing`** (all branches join).

### 5. Lose them (agency evasion on horseback)
**[MABEL's log comes over Hoyle's Drop behind him, upright, the plaid sash streaming. She lands in the
pond standing, the log sinks under her, and she wades ashore with the speaking trumpet still dry.]**

> **MABEL:** *(cheerfully, through the trumpet, from the water)* Bravo, Mr. Harr— *(she sees PIP; the trumpet lowers half an inch)* —Mister! Plain mister! That's a new record for the flume! Zillah will be thrilled!

- Mount Biscuit. Ride out of the pond bowl before the agents can form up. Two **Tuttle teams** on
  horseback spawn on the mill road (systemic evasion; lasso struggle; Tangle pips).
- **Agency barks (systemic, flume variants):**
  - "Mind the sawdust, everyone, it's *very* slippery for the horses!"
  - "Sir! Sir, you've left a boot in the flume! We'll send it on!"
  - "Agent Wagtail, the *gentleman,* not the *boy*! We are not lassoing children, Hubert!"
- Pip rides beside Cash. He is having the best day of his life.
> **PIP:** Who were they? Why were they so NICE?
> **CASH:** Agency men. They're nice to everybody.
> **PIP:** Why are they chasing *you?*
> **CASH:** *(riding hard)* Bounty.
> **PIP:** On you? How much?
> **CASH:** Too much.
- Escape condition: break line of sight for 20 s in the trees (the fog helps; systems: Whisperpines fog
  reduces agent detection range).

### 6. Camp
**[Sawdust Hollow. Dusk. CASH rides in soaked, with a boot missing. Biscuit is muddy and furious about it.
PIP is already telling everyone.]**

> **PIP:** —and he rode a LOG down the FLUME and there were LADIES with LASSOS and a BAND on a RAFT and he jumped on the BAND—
> **LETTIE:** *(to Cash)* You jumped on a band.
> **CASH:** Briefly.
> **CAPTAIN:** *(at the map table)* Did you get the look at Widowmaker?
> **CASH:** Switch at the north end. Spur off it, eastbound. Water tank a kilometre short.
> **CAPTAIN:** *(writing, satisfied)* Good. Good, Cash. *(beat, not looking up)* The agency's in the Whisperpines, then.
> **HEN:** *(from the fire, flat)* Six. Plaid. Pine cones.
> **CAPTAIN:** Bounty hunters in plaid. *(she shakes her head)* Chasing Cash. Again. *(beat)* What's your bounty up to, son?
> **VIRGIL:** *(not looking up)* Six hundred. On the Marshal's poster. Agency doesn't post. Agency doesn't say. *(he writes something down)* I've always found that interesting.

- **If `pip_read_banner`** (whatever Cash said), Pip adds, to the whole fire: "And there was a sign that said WELCOME HOME MISTER HARROWGATE!" and the Captain's pen stops. Hold three seconds.
> **CAPTAIN:** *(very quietly)* Harrowgate.
> **CASH:** Trap. *(or, if he blamed the gang trap:)* Told you, Pip.
> **CAPTAIN:** *(beat; then, slowly, back to her map)* Let them come. I've got things to say to a Harrowgate.
- No further delta; the -10 has already been paid. Builders: the three-second silence is the point.

**Mission complete.**

---

## Fail conditions (Plunketted)
- Three Tangle pips, an unbroken lasso tow, falling from the flume (into the CATCHMENT net), or capture
  in objective 5 = **PLUNKETTED**.
- **Courtesy variant: the logging spur.** Wake in the Courtesy parked on the H.T. logging spur at
  Sawdust Hollow yard, 800 m from camp (the escape is short; the shame is long). Pomfrey lines:
  1. "Good afternoon, sir. You'll notice we're on a logging spur. The agency apologises for the pine smell. I've done what I can with lavender."
  2. "Sir's boot was recovered from the flume. I've dried it. I've dried the other one to match. Sir now has two dry boots and one wet sock. I've decided to live with that."
  3. "Agent Tuttle asked me to say it was a lovely ride and you were nearly in the cake."
- Escape: out of the car, across the logging yard (watchmen from `ch3_footplate`, unarmed here), back to
  camp. Mission resumes at objective 6 with the **Scrubbed** status (Cover -2 on arrival) and evening
  dress (Cover -10 if not changed; see bible 6.4). The banner beat is skipped (Pip never saw it); Pip's
  camp line becomes: "Cash went up a hill and came back in a *suit.*"

## Optional and ambient lines
- **ZILLAH** (if the player returns to the flume head on any later day): "Fastest anyone ever came down my flume. Fastest anyone ever came down it *chased*, anyway. Want to go again? It's free. Railroad charges a dollar but I don't tell 'em."
- **ZILLAH** (on why it's called Hoyle's Drop): "My husband. Went over it in '71. Laughed all the way down. Didn't stop laughing till '84." *(beat)* "Natural causes. He was very happy."
- **MABEL** (any later systemic encounter in the Whisperpines): "Mr. Harrowgate! The flume! I haven't stopped talking about it!"
- **Ferrand Trio** (repeatable, the catch pond, any day): they're still on their raft, moored, playing. Odile: "We're contracted until Thursday."
- **Newspaper** (*Splinter Sawdust*, weekly, a single sheet): LOG RIDER BREAKS FLUME RECORD; STRING TRIO "DISRUPTED"; AGENCY "DELIGHTED"
- **Collectible:** the banner (if shot down, it can be dived for in the pond; inventory item *"Welcome Home" banner, wet*. Cover hazard if carried into camp: -10, systems).

## Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Banner: shot down / ridden through / Pip reads it | 0 / -2 / -10 | |
| Pip follow-up: different Harrowgate / gang trap / brood | +5 / +5 / +2 | 0 / -1 / 0 |
| Plunketted: Scrubbed / evening dress at camp | -2 / -10 | |

## Rewards
- Gallows Ridge flume becomes a repeatable ride (Zillah; time trial with medals: Plain, Fine, Splendid).
- Map: Widowmaker Trestle switch, spur and water tank marked (Comet prep).
- Flags: `banner_shot` / `banner_worn` / `pip_read_banner`, `complimented_mabel`, `trio_charmed`.

## Notes for builders
- **Speed is the joke and the thrill.** The log should feel like it can kill you and never does: big
  spray, wood-on-wood thunder, the trestles flicking past at eye level. Camera low behind the log.
- Agents never fall off. They ride their logs like Mabel taught them (badly, but they don't fall).
  When "hit" by a broken rope, they sit down on their log and drift.
- The FOCUS shot at the banner is scripted to be makeable in the slowed window; two rope targets, 18 m.
- Lasso ropes and the banner ropes share one "shootable rope" component (also used in `ch3_gilded_comet`
  for the Courtesy's coupling chains if the Comet writer wants it).
- No gang member other than Pip sees anything in this mission. The agency still never says "Harrowgate"
  in front of Pip; Mabel only says it on the ridge (no gang) and in the Throat (Pip is at the bottom).
  The banner is the agency's single misjudgement: they hung it before they knew Pip would be there.
  If the player asks Mabel at any later encounter: "The banner was *premature,* dear. Winsome's very upset."
