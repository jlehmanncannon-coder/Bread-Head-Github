# ch6_a_rolling_boil: A Rolling Boil

| Field | Value |
|---|---|
| Chapter | 6, mission 5 of 14 (new; slots after `ch6_nobody_watching`) |
| Giver | Mama Delphia Hebb (boil master of Crawdad Landing) |
| Start | The commons dock, Crawdad Landing, Saturday noon after the flood |
| Prerequisites | `ch6_nobody_watching` |
| Unlocks | `ch6_bottomfeeders` (Delphia tells Cash where Gristle's Reach is, see Part 4) |
| Teaches / showcases | cooking minigame (fire heat, seasoning order, timing), social stealth as a waiter (serve, clear, pocket, sabotage while being watched), Habit Checks that now *help*, a kitchen brawl with environmental weapons (paddles, pot lids, a scalding-pot spill zone) |
| Length | 18 to 22 minutes |
| Reason to exist | Pip's mend. Pip copied Cash's manners because he thought they were how outlaws act; the reveal made him feel stupid. Here he finds out manners are a tool, and decides they're fine, actually, if you use them on the right people (his canon Chapter 6 line, `characters.md`). Also: Cash learns to cook, badly, for money. |
| Best laugh | Pip, as maître d', to an Ironside corporal holding a fork: "Outside in, sir. You start outside and you work in. Like a siege." |

---

## Part 1: The pot

**[Noon. The commons dock, still muddy from the flood. Long trestle tables, fifty townsfolk, banjo,
six cast-iron pots the size of bathtubs over driftwood fires. MAMA DELPHIA HEBB, fifties, arms
like a blacksmith, runs the boil with a paddle the length of a canoe. Her father, THIBAULT HEBB, is in
his rocking chair at the head table.]**

> **OLD HEBB:** *(pointing at Cash with his pipe)* That's him. That's the bishop fella. *(or, if carried)* That's him. That's the kidnapper.
> **DELPHIA:** My cook broke her wrist in the flood. I need a pot stirred, and Daddy says you're the only man in the Landing who'll do a thing just because he's asked.
> **CASH:** I've never cooked anything.
> **DELPHIA:** Never?
> **CASH:** I've watched. *(beat)* From a distance. Through a door. There were usually eleven people involved.
> **DELPHIA:** *(handing him the paddle)* Well, now there's one. Pays a sack of crawfish and a dollar.
> **CASH:** *(very still)* A dollar.
> **DELPHIA:** That too much?
> **CASH:** It's the most I've ever earned.

### 1. The boil (cooking minigame)
One pot, four stages. The fire has a heat gauge (feed driftwood `[STOKE]`, damp it with a ladle of
water `[DAMP]`). The pot has a rolling-boil indicator: the water's surface animates from still, to
simmer, to rolling, to boiling over.
1. **Season the water:** add, in order, salt, cayenne, lemons, garlic, onions, bay. Delphia calls
   the order once, fast. Cash can add in any order; wrong order is fine but costs flavour score.
2. **Potatoes in** at a rolling boil. 6 minutes in-game (compressed to 40 s).
3. **Corn in** at minute 4.
4. **Crawfish in** last, 3 minutes, then **kill the heat** and let them **soak**. The soak is the
   secret. Soak too short: bland. Too long: mush. The soak window is a moving green band on the gauge.

[HABIT CHECK: refined / rough | trust 0] *Taste the broth from the spoon with a small, judicious
sip, then pronounce* / *slurp from the paddle.*
- **Refined:** Cash tastes it like a sommelier. "It wants acid. And it's thinking about smoke, but it
  hasn't committed." Delphia stares, then adds a lemon and a handful of hickory to the fire. Flavour
  score +20. Delphia: "Where'd you learn to talk to soup like that?" Cash: "I was raised by soup."
- **Rough:** he slurps and burns his mouth. Flavour score +0. Hebb, from his chair: "Ha!"

Score bands (flavour, timing, not boiling over) decide the end-of-mission reviews from the long
tables (see ambient). Any result completes the mission.

> **DELPHIA:** *(watching him stir)* You stir like you're writing your name.
> **CASH:** Is that wrong?
> **DELPHIA:** It's slow. Write a shorter name.

---

## Part 2: Pip

**[Mid-boil. A small figure pushes through the crowd with a basket on his arm and a list in his
fist. PIP, fourteen. He stops dead when he sees who's on the paddle. Then he walks up and stands
beside the pot with his elbows out, very wide.]**

> **PIP:** Dee sent me for onions.
> **CASH:** Pip.
> **PIP:** *(loudly, wiping his nose on his whole forearm)* Onions. Six. I don't want to talk to you.
> **CASH:** Alright.
> **PIP:** *(louder)* I'm just here for ONIONS.

**[Pip takes a crawfish off the table, sucks the head with a noise like a drain, spits the shell
past Cash's ear into the pot, and wipes his hands on his own hair. He maintains eye contact the
entire time. It's a performance. It's been rehearsed.]**

> **PIP:** I don't do manners anymore. I bowed at Hen. HEN. She looked at me for a whole minute. Rufus asked if I was going to be a duke. Goldie called me "Your Grace" for two days. I asked Dee for a finger bowl in FRONT of PEOPLE. *(beat, cracking)* You let me. You let me do all of it. You knew what it looked like and you let me.

```choice
id: ch6_a_rolling_boil.pip_arrives
prompt: "PIP: You knew what it looked like and you let me."
witnesses: [chr_pip]
options:
  - key: a
    label: "Elbows, Pip."
    tag: refined
    line: "CASH: (without thinking) Elbows."
    reply:
      - "PIP: (pure fury) ELBOWS?"
      - "CASH: (stricken) I didn't mean it. It's a reflex. It's like a sneeze."
      - "PIP: You SNEEZE elbows at people? (He puts both elbows on the table so hard a pot lid jumps.) There. Elbows. Rich people elbows."
    effects: {trust: -1, loyalty: {chr_pip: -1}}
  - key: b
    label: "Teach me crawfish."
    tag: kind
    line: "CASH: (holding up a crawfish, helpless) Pip. I don't know how to eat these. I've been standing here an hour. Everyone's doing a thing with the head."
    reply:
      - "PIP: (suspicious) ...You don't know how to eat a crawfish."
      - "CASH: I've only ever had them in a bisque."
      - "PIP: What's a bisque?"
      - "CASH: It's when somebody else eats the crawfish for you and leaves you the soup."
      - "PIP: (a long pause, then, grudging, taking it from him) Pinch here. Twist. Pull the tail. Suck the head. Don't be a baby about the head."
    effects: {trust: 3, loyalty: {chr_pip: 2}, flags_set: [pip_taught_crawfish]}
  - key: c
    label: "You're right."
    tag: half_truth
    line: "CASH: You're right. I should have stopped you. Manners are a costume, Pip. I wore one and you copied it."
    reply:
      - "PIP: (deflating, quiet) So it was all fake."
      - "CASH: (beat) I didn't say that."
      - "PIP: You said costume. Costumes are fake. Barty's a cactus and he's not a cactus."
    effects: {trust: 0, loyalty: {chr_pip: -1}, flags_set: [pip_manners_fake]}
```

- If `pip_taught_crawfish`, Cash does it Pip's way for the rest of the mission and is very bad at it.
  The head gag repeats once: Cash sucks the head, holds very still, and says, with real dignity, "I
  see." Pip almost laughs. Doesn't.

---

## Part 3: The right people

**[The banjo stops. Five grey coats push through the crowd from the landing stage, where an Ironside
steam launch is tied up. CORPORAL LOWRY THRUM, thirties, mustache like a scrubbing brush, takes a
plate from a child's hands and sits at the head table in Hebb's spot. Hebb is still in the
chair. Thrum sits on the arm.]**

> **THRUM:** Afternoon. Ironside Protective Services. We'll be eating. On the railroad. *(to Delphia)* That means free.
> **DELPHIA:** That means no.
> **THRUM:** *(pulling a folded poster from his coat and laying it on the table)* Also looking for a gang hiding in this swamp. Grim Particulars. And this man. Tall, pale, rich. Holds his cup funny. *(He looks around the dock.)* Seen him?

**[The poster is the good one: noble cheekbones, melancholy refinement. Cash is three metres away in
an apron, covered to the elbows in crawfish boil, with a bandana over his hair and cayenne in his
eyebrows. Thrum looks straight at him and away again. Pip looks at the poster. Then at Cash. Then at
Thrum. Something changes in Pip's face.]**

> **PIP:** *(stepping forward, standing very straight, voice dropping into a perfect, terrible imitation of Grisewood he has never heard)* Gentlemen. Welcome. You can't eat here.
> **THRUM:** Says who?
> **PIP:** Says the *seating*. These are the common tables, sir. Officers of the railroad do not eat at common tables. *(beat)* There's a proper service. Linen. Courses. I'll need to seat you myself.
> **THRUM:** *(slowly, flattered against his will)* ...Courses?
> **PIP:** Five, sir. *(snapping his fingers at Cash without looking)* Waiter.

### 2. The service (social stealth)
Pip runs the front of house. Cash is the waiter. The Ironside five sit at a table Pip has had
Delphia's boys drag to the end of the dock and cover with a bedsheet. Pip seats them in an order
only he understands ("The corporal faces the water. The privates face the corporal. That's
respect.").

**Cash's secret objectives** (any order, while serving five courses; each course is a timed window):
- **Unload their belts:** reach behind seated men while setting plates (pickpocket mechanic, `[LIFT]`
  under the table-cover). Each man has a detection cone that narrows when Pip is talking to him.
  Cartridges go into the lemonade bucket.
- **Tie bootlaces** under the table (two pairs, to each other). Crawl prompt during the "crumbing the
  table" course.
- **Pull the bung** on the Ironside launch at the landing stage (a 20 m walk away from the table; Pip
  must hold all five men's attention with a toast while Cash goes).
- **Optional: switch Thrum's poster** for one of Opaline Fairbanks's dime novel covers from the general
  store rack (*Cash Calloway, Terror of the Rails: The Prussian Prince*). Payoff in Part 4.

**Serving Habit Checks** (three, one per course; here the refined action is the *correct* one, and a
correct service lowers the Ironside men's awareness):
- [HABIT CHECK: refined / rough | trust 0] *serve from the left* / *drop the plate in front of him*
- [HABIT CHECK: refined / rough | trust 0] *clear from the right* / *stack plates up your arm*
- [HABIT CHECK: refined / rough | trust 0] *pour with the label toward the guest* / *pour from height*
- Refined: detection cones shrink for that course. Rough: Thrum frowns; cones widen. Pip, aside, at each
  rough one: "Left! You *taught* me left!" At each refined one, Pip, under his breath, a little
  reluctantly: "...Good."

**Pip's service lines (the courses):**
> **PIP:** First course. The crawfish, *consommé*. *(It's the boil water in teacups.)* You sip it. You don't slurp. A gentleman doesn't let the soup know he's enjoying it.
> **IRONSIDE PRIVATE:** *(holding his teacup with his whole fist)* Like this?
> **PIP:** *(gravely)* Close. Little finger, sir. Out. Further. That's it. That's how you can tell a man's been somewhere.
> **PIP:** Second course. Corn. You don't hold the corn, sir. Nobody of quality holds corn. You *address* the corn.
> **THRUM:** How do you address corn?
> **PIP:** Formally.
> **PIP:** *(to Thrum, who has picked up the wrong fork)* Outside in, sir. You start outside and you work in. Like a siege.
> **THRUM:** *(impressed)* Like a siege.
> **PIP:** The toast, gentlemen. *(lifting a tin cup)* To the railroad. *(beat)* In Latin. *(He does not know any Latin.)* ...Veni. Vidi. Vamoose.
> **IRONSIDE (all, raising cups, solemn):** Veni, vidi, vamoose.

*(Cash, at the bung, hearing this across the dock, has to stop and steady himself on a piling.)*

### 3. Thrum's question
Before the last course, Thrum grabs Cash's wrist as he sets down the plate. He looks at the hand.

> **THRUM:** Waiter. You've got soft hands for a cook.
> **CASH:** I'm not a cook.
> **THRUM:** What are you, then?

```choice
id: ch6_a_rolling_boil.corporal
prompt: "THRUM: Soft hands for a cook. What are you, then?"
witnesses: [chr_pip]
timer_s: 6
default: b
options:
  - key: a
    label: "Blame the ferry."
    tag: blame
    line: "CASH: Ferryhand. Thwaite's. The rope takes the skin off and it grows back soft. It's a known thing."
    reply:
      - "THRUM: (frowning) That doesn't sound right."
      - "PIP: (instantly, with authority) It's in the encyclopaedia, sir. Under F. Ferry. Soft hands. Very common."
      - "THRUM: (letting go) ...Huh."
    effects: {loyalty: {chr_pip: 1}}
  - key: b
    label: "Brood at him."
    tag: deflect
    line: "(CASH looks at Thrum the way a man looks at a horizon he has ridden away from. He says nothing at all.)"
    reply:
      - "THRUM: (unsettled, letting go) ...Alright. Alright, waiter. No need to look at me like that."
      - "PIP: (aside, deeply impressed) Do that again later. I want to learn that one."
    effects: {}
  - key: c
    label: "Tell him the truth."
    tag: half_truth
    line: "CASH: I'm the heir to Harrowgate Transcontinental, Corporal. You're sitting at my table, eating my lunch, in my railroad's name."
    reply:
      - "THRUM: (a long beat; then he laughs, hugely) Ha! HA! The heir! Waiting tables! (to his men) The HEIR, boys!"
      - "IRONSIDE PRIVATE: (laughing) And I'm the Bishop of Grand Terminus!"
      - "PIP: (muttering) The bishop's a mule here. Mule's nicer."
    effects: {flags_set: [told_thrum_truth]}
```

- `told_thrum_truth`: nobody believes him. Thrum repeats it as a joke to Coldwell later; in
  `ch6_stiltwater` an Ironside bark: "Thrum says the heir waits tables!" / "Thrum says a lot of things."

---

## Part 4: The bill

**[The last course. Pip presents a folded sheet on a tin plate to Thrum with a small bow.]**

> **PIP:** Your bill, sir.
> **THRUM:** *(unfolding it)* Five courses, two dollars each, gratuity, linen hire, the *Latin*— twelve dollars?
> **PIP:** And the poster, sir. You'll want your poster back.

**[Thrum looks down. If the poster was switched, it's the dime novel cover: Cash as a Prussian prince
wrestling a bear on a train. Thrum stares at it. Then at Pip. Then at the empty cartridge loops on his
belt. Then he tries to stand, and his boots are tied to the private's boots.]**

> **THRUM:** *(going down like a felled tree)* GET THEM!

### 4. The brawl
- **Fists and furniture.** Guns are out of play: Ironside have no cartridges (for each belt Cash
  failed to empty, one Ironside man still has a loaded pistol and the fight gets harder; these men
  shoot to kill, and townsfolk scatter).
- **Environmental weapons:** boil paddles (long reach, sweep), pot lids (block, then bash), crawfish
  trays (thrown, stun), the lemonade bucket (now full of cartridges; heavy, one-use, "sent to bed").
- **The pot:** kicking a pot's legs tips it; a 3 m spill zone of hot water and crawfish knocks anyone
  in it flat for 4 s (the "scalded" stagger; comic hopping, no injury shown). Cash can be caught in it
  too.
- **Allies:** Delphia with her canoe-paddle, swinging it like a gate. Hebb rocks forward in his
  chair at exactly the right moment and trips a man. Lamarre, one glove, wrestles a private into the
  water the old way. Pip throws crawfish with frightening accuracy.
- **The launch:** if the bung was pulled, the Ironside men flee to their launch and it sinks gently
  at the landing stage with them aboard, settling in a metre of water. They stand in it, waist deep.
- Barks:
  - **DELPHIA:** "Not on the TABLES! I got PIE on the tables!"
  - **PIP:** "Outside in! OUTSIDE IN!" *(hitting a man with the outermost spoon, then the next one in)*
  - **OLD HEBB:** *(rocking)* "Eleven floods! I can do a brawl!"
  - **THRUM:** "It's a boil! Who brawls at a BOIL?" / **LAMARRE:** "Everybody, son. That's what a boil is for."
  - **CASH**, ducking a paddle: "Pip, behind you." / **PIP:** "I KNOW. I'm letting him get close. That's TECHNIQUE."

**[The last Ironside man stands waist-deep beside the sunk launch, dripping. Pip walks to the end of
the dock, takes off his hat, and bows to him. A perfect, deep, Harrowgate Hall bow.]**

> **PIP:** Thank you for dining with us. Do come again. *(He puts his hat back on.)* Don't.

**[As the crowd cheers, a barefoot girl of about twelve with a frog gig longer than she is, who has
watched the whole brawl from a piling without moving, looks Cash up and down once, hops into a pirogue
and poles away south-east without a word.]**

> **DELPHIA:** *(following his look, handing him his dollar)* That's Dodie Gristle. Ophelia's niece. *(beat)* Mr. Wren's man was asking round the Landing who could get a fella near the big Ironside boat. Only answer's the Bottomfeeders. Gristle's Reach. South-east, past the dead oak. Go at dusk. *(beat)* Don't take Pip. Ophelia'll teach him cards.

(Hook for `ch6_bottomfeeders`; Dodie is `chr_dodie` from that script. She does not speak here, so
their first exchange there still plays as written.)

---

## Part 5: Onions

**[Sundown. The dock cleared. Pip sits on the edge with his feet over the water and a sack of six
onions. Cash sits down beside him with his wages: a sack of crawfish and a dollar.]**

> **PIP:** That was the best thing I ever did.
> **CASH:** It was.
> **PIP:** I bowed at him. The good bow. The one you do for ladies when you forget yourself. *(beat)* It worked because he thought I was a waiter. *(beat)* Were they fake? The manners. Like the name?

```choice
id: ch6_a_rolling_boil.manners
prompt: "PIP: Were they fake? The manners. Like the name?"
witnesses: [chr_pip]
options:
  - key: a
    label: "Real. Wrong people."
    tag: kind
    line: "CASH: They're real, Pip. Every bow I ever did was a real bow. I just did them for the wrong people. For a whole life, I did them for the wrong people."
    reply:
      - "PIP: (thinking very hard, then, slowly, as if he's discovered it) So manners are fine, actually. You just have to use them on the right people."
      - "CASH: (beat) That's better than anything I was taught."
      - "PIP: (pleased, trying not to be) I'm gonna bow at Dee. She's the right people. She'll hit me with a spoon."
      - "CASH: Which spoon?"
      - "PIP: (grinning for the first time) Doesn't matter. That's the point."
    effects: {trust: 4, loyalty: {chr_pip: 2}, honor: 2, flags_set: [pip_manners_right_people]}
  - key: b
    label: "All of it. Fake."
    tag: cruel
    line: "CASH: All of it. Every bow. I was a fraud from my hat to my boots, Pip, and you shouldn't copy a fraud."
    reply:
      - "PIP: (very quiet) The bow worked, though. Just now."
      - "CASH: ..."
      - "PIP: So it can't have been all fake. (He gets up with the onions.) You're wrong about that. You're wrong about yourself a lot, I think."
    effects: {trust: 1, loyalty: {chr_pip: 0}, flags_set: [pip_manners_right_people]}
  - key: c
    label: "I'll send you to school."
    tag: refined
    line: "CASH: Pip. When this is over, I can send you anywhere. A proper school. Latin, Greek, fencing. You'd have the best of everything."
    reply:
      - "PIP: (staring at the water) I don't want a school."
      - "CASH: What do you want?"
      - "PIP: I wanted you to have told me. (He stands up.) Can't buy that one. It's not in a shop."
    effects: {trust: -2, loyalty: {chr_pip: -1}, flags_set: [tried_to_buy_pip]}
```

> **PIP:** *(at the end of the dock, turning back, whatever was chosen)* I'll tell Dee you made a boil. She'll say it's a different stew.
> **CASH:** It is a different stew.
> **PIP:** *(walking off into the dusk with the onions)* That's what she always says.

**Mission complete.** `ch6_bottomfeeders` unlocks.

---

## Fail conditions
| Trigger | Result |
|---|---|
| An Ironside man spots a lift or the bung-pull (detection meter full) | Not an immediate fail: the brawl starts early, with every unemptied belt loaded. If Cash is downed in the brawl: fail, restart at Part 3. |
| Cash is downed in the brawl | Fail: "Sent to bed at a boil. Delphia is disappointed." Restart at Objective 4. |
| Pip is downed | Fail: "Dee will never forgive you. Neither will you." Restart at Objective 4. |
| A civilian is killed by gunfire | Fail (standard civilian rule). |
| Boil burned (pot boils over three times) | Not a fail. Flavour score 0; reviews are brutal; Delphia pays the dollar anyway. "I said I'd pay you for stirring. You stirred." |

## Optional and ambient lines
- **Long-table reviews (by flavour score):**
  - High: "Who made this pot?" / "The tall fella. The rich one." / "Rich fella can cook?" / "Rich fella can cook *this*."
  - Middle: "It's a boil." / "It's a fine boil." / "It'll do." (an Adequate native, visiting)
  - Low: "Who made this pot?" / "The tall fella." / "Somebody should tell him." / "Somebody should tell him *kindly*. He's had a week."
- **DELPHIA** (to Cash, while he stirs): "Daddy says you asked him like a bishop. Nobody's asked Daddy anything in twenty years. He's been insufferable." *(if carried)* "Daddy says you kidnapped him in Mama's chair. He's been insufferable. He loves it."
- **LAMARRE:** "Mayor's privilege. First crawfish. *(eats it)* ...Second crawfish's also mayor's privilege."
- **OLD HEBB** (to Pip, during the service): "You. Boy. You've got the bow of a duke." / **PIP:** "Thank you, sir." / **OLD HEBB:** "Wasn't a compliment. But it's a good bow."
- **IRONSIDE PRIVATE** (to another, mid-service): "I've never been called 'sir' by a waiter." / "It's nice, isn't it." / "It's very nice. I feel like I've been somewhere."

## Trust / honor
| Event | Trust | Honor |
|---|---|---|
| Pip arrives: elbows / teach me / you're right | -1 / +3 / 0 | |
| Thrum: ferry / brood / truth | | |
| Manners: right people / all fake / school | +4 / +1 / -2 | +2 / 0 / 0 |
| Civilians protected in brawl (none downed) | | +3 |

## Rewards
- Cash's wages: **$1.00** and a sack of crawfish (consumable; restores health; "a different stew" if
  given to Dee in Chapter 7 camp).
- Ironside cartridges recovered from the lemonade bucket (ammo, 40 rounds, slightly sticky).
- Recipe unlocked: **Crawdad Landing Boil** (camp cooking item; big group buff). Delphia teaches it
  only if flavour score was middle or high. If low: "Come back when you've stopped writing your name."
- Pip's per-member loyalty (per choices).
- Flags: `pip_manners_right_people` (Pip's line at the Convention in Chapter 7 uses this: he bows to
  Mrs. Plunkett, and it is the right people), `tried_to_buy_pip` (counts toward `bought_count`).

## Notes for builders
- The **cooking minigame** is reused for camp cooking in Chapter 7; build it generic (heat gauge,
  ingredient order list, timing windows, soak band).
- **Waiter stealth:** each seated Ironside man has a short forward cone and a "chatting" state where
  his cone shrinks to near zero. Pip drives the chatting states by script and player prompt (`[SIGNAL
  PIP]` to make him start a distracting bit of business at a chosen man: a toast, a correction, a fork
  lesson). Limit three signals per course.
- The **dime novel poster swap** requires a stop at the general store rack (5 cents, which is half of
  Cash's money if he came in with ten; or steal it, honor -1, the shopkeeper: "Take it, it's about
  you").
- Pip's Grisewood voice: he has never met Grisewood. The joke is that it's exactly right anyway,
  because it's Cash's imitation of Grisewood, which Pip has been copying for two years without
  knowing who it was. If `ch2_below_stairs` was played, Grisewood's VO actor should record Pip's
  service lines as a reference read.

## New named characters (first appear here)

| id | Name | Role | Region / location | Voice note | First appears |
|---|---|---|---|---|---|
| `chr_delphia` | Mama Delphia Hebb | boil master of Crawdad Landing, Old Hebb's daughter | Mudcat Bayou / Crawdad Landing commons dock | arms like a blacksmith, a paddle like a canoe; "Write a shorter name." | `ch6_a_rolling_boil` |
| `chr_lowry` | Corporal Lowry Thrum | Ironside corporal, eats for free | Mudcat Bayou / Crawdad Landing | bully with a scrubbing-brush mustache who is secretly thrilled to be called "sir" | `ch6_a_rolling_boil` |
