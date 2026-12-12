# ch7_never_nap: We Never Nap

| Field | Value |
|---|---|
| Chapter | 7, new mission (slots after `ch7_terminus_by_night`, before `ch7_stop_press`) |
| Giver | Senior Agent Horace Wren |
| Start | The Plunkett Building, Lamplighters' Row, Grand Terminus (seven storeys, lit all night, an open eye in gilt over the door) |
| Prerequisites | `ch7_terminus_by_night` |
| Unlocks | `ch7_stop_press` |
| Gang present | the Captain, Hen, Corny, Lettie |
| Teaches / showcases | **escort play** (the Proving Hall delivery drill: the gang protects Cash from a full Tuttle team), **non-lethal arsenal** (gun upgrade: Courtesy Rounds, the Persuader net launcher, chamomile smoke), **"Look Vigilant" stealth** (hiding in plain sight in a building where nobody sleeps), a rooftop chase and gunfight |
| Length | 25 to 32 minutes |
| Reason to exist | Ironside knew the route last night. The agency and the gang must agree one plan to deliver Cash, and find out who leaked the last one. Puts Mrs. Constance Plunkett in a room with Cash without spending the one line she has for him at the Convention. |
| Best laugh | **MRS. PLUNKETT:** "Mr. Wren, please inform Mr. Harrowgate that I am not speaking to him." **WREN:** "She's not speaking to you, sir." **CASH:** "I heard." **MRS. PLUNKETT:** "Mr. Wren, inform him that he did not." |

**State note:** see `ch7_odds_on` (Recognition, Trust). Inside the Plunkett Building Recognition is
off: everybody here knows exactly who he is.

**Canon note (resolves a constraint).** `characters.md` says Mrs. Plunkett "speaks to Cash once, at
the Convention". She does not break this. In this mission she addresses everyone in the room except
him, through Wren, by Handbook rule: *"The Founder does not address a client prior to delivery."*
Her one line to him is still the roll-call line.

## Location: the Plunkett Building
- **Lobby:** marble, a reception desk, a framed Handbook rule 4 (AGENTS DO NOT NAP. *Agents may, in
  emergencies, close their eyes vigilantly.*), and a clock that is right.
- **Second floor, the Proving Hall:** a two-storey drill hall dressed as a street, with canvas
  shopfronts, a mock tram on rails, a mock saloon, and a gallery for observers.
- **Third floor, Quartermaster's stores and the range.**
- **Fourth floor, the Infirmary.**
- **Fifth floor, the Telegraph Room:** forty keys, pneumatic tubes to every floor, a night shift
  that is also the day shift.
- **Sixth floor, the Founder's office.** **Seventh, the Archive** (forty-one heirs, one shelf each,
  one very long shelf for Cash).
- **The roof:** water tanks, a signal mast, and a plank to the roof of the Merchants' Exchange.

There are no beds in the building. There is one chair in the Founder's office, and it is not
comfortable.

---

## Opening (cutscene, the lobby, 7 a.m.)

**[The gang come in out of the rain, still powder-black from last night. Behind the reception desk,
AGENT CORDELIA WHIMBREL, small, round spectacles, a pen in each hand, writing two things at once.]**

> **WHIMBREL:** Good morning. Do sign the visitors' book. Name, business, and time of arrival. We'll fill in the time of departure.
> **CAPTAIN:** *(signing with a flourish)* Augusta Thorne. Business: *Step Twelve*.
> **WHIMBREL:** *(reading it, with real respect)* Twelve. You've been busy.

**[CASH takes the pen.]**
**[HABIT CHECK: sign "C. Calloway" / sign "C. P. Harrowgate IV" with the full flourish | Trust +1 rough]**
- Rough: he signs Calloway, deliberately. Hen, watching: "That's the first time I've seen you
  write it like you meant it." (Trust +1.)
- Refined (default): the full signature, the IV with the little loop. Whimbrel: "Oh, *lovely*.
  We've had the signature on file for six years and never seen it done live." No penalty; Lettie
  leans over to look, and says, "Show-off."

> **WREN:** *(arriving on the stair, a fresh cravat, the same face as always)* Captain. Mr. Harrowgate. Thank you for coming. The Founder will see you. *(beat)* She will not, strictly, *see* you, sir. You'll understand.

---

## Objectives

### 1. The Founder's office (the plan)
**[A narrow room. A desk with nothing on it but a watch. MRS. CONSTANCE PLUNKETT, seventy, small,
upright, in grey silk, a silver open-eye brooch. She is reading a file four inches thick. She does
not look up. She does not look at Cash once in the whole scene.]**

> **MRS. PLUNKETT:** Captain Thorne. Sit.
> **CAPTAIN:** I'll stand, ma'am.
> **MRS. PLUNKETT:** So did I, in '61. *(turning a page)* Mr. Wren, please inform Mr. Harrowgate that I am not speaking to him.
> **WREN:** She's not speaking to you, sir.
> **CASH:** I heard.
> **MRS. PLUNKETT:** Mr. Wren, inform him that he did not.
> **WREN:** You didn't, sir.
> **MRS. PLUNKETT:** Last night Ironside knew Mr. Wren's route to the minute. Mr. Wren's itinerary is known to this building and to God. God has not been asked. *(She closes the file.)* Captain. You have a plan.
> **CAPTAIN:** Step Twelve. We deliver him ourselves. Our horses. Our guns. Our way.
> **MRS. PLUNKETT:** We have a plan also. Four hundred and twelve pages. Mrs. Tuttle has themed it.
> **CAPTAIN:** What's the theme?
> **WREN:** *(apologetically)* "Homecoming."
> **MRS. PLUNKETT:** One delivery. One plan. Somebody must yield. Mr. Wren, ask the client who.

```choice
id: ch7_never_nap.plan
prompt: "WREN: The Founder asks whose plan you'll follow, sir."
witnesses: [chr_captain, chr_hen, chr_corny, chr_lettie]
options:
  - key: a
    label: "The Captain's."
    tag: kind
    line: "CASH: The Captain's. It's her Step."
    reply:
      - "MRS. PLUNKETT: (to Wren) Note that the client is loyal. It will make him a poor chairman and a good man. Captain, the agency will ride behind you. We do not ride in front of anyone. It is rude."
      - "CAPTAIN: (quietly, surprised) Thank you, son."
    effects: {trust: 5, flags_set: [plan_captain]}
  - key: b
    label: "The agency's."
    line: "CASH: Theirs. Four hundred pages. They've thought of things we haven't."
    reply:
      - "CAPTAIN: (a long breath through her nose) ...They have, at that."
      - "MRS. PLUNKETT: (to Wren) Note that the client can read a room. Captain, page one is yours. We left it blank. We assumed you'd want to write it."
      - "CAPTAIN: (taking the pen, writing) 'Step Twelve.'"
    effects: {trust: -2, honor: 2, flags_set: [plan_agency]}
  - key: c
    label: "Merge them."
    line: "CASH: Both. Captain's Steps, agency's pages. Number them together."
    reply:
      - "MRS. PLUNKETT: (pause) Mr. Wren. How many steps does that make?"
      - "WREN: (doing the sum) Four hundred and twenty-four, ma'am."
      - "CAPTAIN: (horrified and delighted) Step Four Hundred and Twenty-Four."
      - "HEN: (flat) Nobody's chanting that."
    effects: {trust: 2, flags_set: [plan_merged]}
```

> **MRS. PLUNKETT:** Then it's settled, except for the leak. Agent Webb.
> **CORNY:** *(standing up very straight)* Ma'am.
> **MRS. PLUNKETT:** Your file reads "Status: Unresponsive." Two years. One telegram. *(beat)* Did you nap, Agent Webb?
> **CORNY:** I rested my eyes in a vigilant manner, ma'am.
> **MRS. PLUNKETT:** For two years.
> **CORNY:** Certainly.
> **MRS. PLUNKETT:** *(She uncaps a pen. She crosses out one word on the file and writes another. The camera sees it: "Responsive.")* The Telegraph Room, Agent Webb. Take the client's friend who tracks things. Find me who is selling Mr. Wren's itinerary. Mr. Wren, tell the client he may go and be useful.
> **WREN:** You may go and be useful, sir.

### 2. The Proving Hall (escort drill)
**[Second floor. AGENT MABEL TUTTLE on the observers' gallery with a speaking trumpet and a
clipboard. Below, the canvas street. Six agents with lassos. Agent Quiet by the mock tram. A brass
trio, of course.]**

> **MABEL:** Welcome, welcome! This morning's drill is a *dress rehearsal*! The parcel is Mr. Harrowgate! The escort is the Grim Particulars! My team will attempt to deliver the parcel to the mock Convention door! The escort will attempt to stop us! Today's theme is "Homecoming"! There's lemonade!
> **CAPTAIN:** We're practising *against* you.
> **MABEL:** We're practising against *Ironside*, darling. We're just very good at being the thing that's after him.

**Mechanic: escort drill.** Cash walks the canvas street (120 m, three blocks) to the "Convention
door". He **cannot draw a gun** (it's a drill; agents are colleagues today). The gang members escort
him and respond to orders on the radial command wheel: **Hold** (stop and cover an alley), **Screen**
(walk between Cash and a threat), **Clear** (rush a doorway), **Mount** (board the mock tram).
- The Tuttle team uses every systemic capture move at full difficulty: alley lassos, window nets,
  a cake cart (agents hide in it), Agent Quiet appearing at the door you were heading for, and Barty's
  understudy, **Agent Dove**, disguised as a lamppost.
- **Win:** reach the door with fewer than 3 Tangle pips. **Lose:** "Plunketted" in drill form: Mabel
  rings a bell, everyone resets, and Pomfrey (on the gallery, holding a towel) says "That would have
  been a bath, sir." Two retries before the drill auto-completes with a scolding.
- Each escort order that works logs a **drill lesson** (Hold the alley, Screen the window, Clear
  the cart, Ride the tram). Lessons are flags that unlock improved gang behaviours in
  `ch7_union_terminal` and `ch7_roll_call` (builder note; no change to those missions' beats).

**Drill barks.**
- **MABEL:** "The window, Agent Dove! The WINDOW! A lamppost doesn't need to *stand* there, it's not a *real* lamppost!"
- **HEN** (on Screen): "Rope. Left. Tall man. Thinks he's quiet."
- **LETTIE:** "Can I shoot the cake? Not a person. Just the cake."
- **QUIET** *(card, at the door)*: "MR. QUIET IS ALSO THE CONVENTION DOOR. FOR TRAINING PURPOSES."
- **CAPTAIN** (if the gang wins): "*Step Twelve*, children!" **GANG:** *(with something that is, for the first time, very nearly enthusiasm)* "Step Twelve."

### 3. The Quartermaster (gun upgrades)
**[Third floor. AGENT EDMUND NUTLEY, sixty, apron, a magnifying lens on a spring, in a room of
racks: nets, bolas, ropes, and beautifully engineered things that do not kill anyone.]**

> **NUTLEY:** The Handbook forbids agents to carry lethal arms. It doesn't forbid *clients*. But the Founder would prefer, sir, that if you're going to shoot your way to your own seat, you do it with something I've made.

Three items on the bench. Cash takes **one** (the other two go to the gang as AI loadouts).

```choice
id: ch7_never_nap.kit
prompt: "NUTLEY: Choose one, sir. The others will go to your friends."
witnesses: [chr_lettie]
options:
  - key: a
    label: "Courtesy Rounds."
    line: "CASH: The cartridges."
    reply:
      - "NUTLEY: Felt-wadded wax slug over a reduced charge. Knocks a man flat at twenty metres, leaves a bruise the shape of an apology. Fits any of your revolvers. Ballistics are their own; they drop like a disappointed parent. Mind it past thirty metres."
      - "LETTIE: (weighing one in her palm) They're lighter."
      - "NUTLEY: They're kinder, miss. Kinder is lighter. That's not science. That's experience."
    effects: {flags_set: [kit_courtesy_rounds]}
  - key: b
    label: "The Persuader."
    line: "CASH: The net gun."
    reply:
      - "NUTLEY: The Persuader. Under-barrel spring launcher, fits a rifle or a scattergun. One weighted net, four metres across, reload eight seconds. Agent Quiet's own design. He's never told me what he thinks of it."
      - "(A card is slid under the door: MR. QUIET THINKS IT IS ADEQUATE.)"
    effects: {flags_set: [kit_persuader]}
  - key: c
    label: "Chamomile smoke."
    line: "CASH: The tins."
    reply:
      - "NUTLEY: Chamomile and lavender smoke, six tins. A room full of men who suddenly want to sit down. Doesn't work on Plunkett agents. We're immune. We don't sit."
      - "LETTIE: Does it work on you?"
      - "CASH: (sniffing a tin, eyes closing slightly) ...Smells like the nursery."
    effects: {flags_set: [kit_chamomile]}
```

- **The range.** A 40 m indoor range with pop-up targets (Ironside silhouettes, and one of Mr.
  Quiet, which Nutley asks you not to shoot "out of respect"). Test the chosen item: three
  stages (static, moving, a "hostage" target pair). **Lettie's challenge:** if the player scores
  above 80%, Lettie demands a round with the same kit and the hat-band score updates (canon running
  gag). If she wins: "Forty-four to forty-three. Don't say it was the wax." If Cash wins: "Don't
  say it."

### 4. The Infirmary (Barty)
**[Fourth floor. MATRON BEATRICE WOOL, starched to the eyebrows. In the only bed in the building
(it's a medical bed; Matron says that's different), AGENT BARTHOLOMEW "BARTY" FINCH, bandaged, still
wearing Cash's spare coat and hat from last night.]**

> **MATRON WOOL:** Ten minutes. He's to rest. Not *sleep*. Rest.
> **BARTY:** Sir! I did it, sir. I was you. For forty minutes. They shot at me *eleven times*. Nobody looked at me *at all*.
> **CASH:** Barty. You nearly died.
> **BARTY:** *(radiant)* As *you*, sir. It was the best disguise I've ever done.

```choice
id: ch7_never_nap.barty
prompt: "BARTY: Was I convincing, sir?"
witnesses: [chr_lettie]
options:
  - key: a
    label: "You were better than me."
    tag: kind
    line: "CASH: You were better at it than I am."
    reply:
      - "BARTY: (overcome; he tries to salute and pulls a stitch) Ow. Thank you. Ow."
      - "MATRON WOOL: That's enough feelings, Agent Finch."
    effects: {honor: 2, flags_set: [barty_praised]}
  - key: b
    label: "Give him the hat."
    tag: kind
    line: "CASH: Keep the hat. It's yours. You earned the hole in it."
    reply:
      - "BARTY: (turning the hat; there's a bullet hole through the crown) ...I'll never wear it. I'll wear it every day."
      - "LETTIE: (quietly, to Cash, as they leave) That was a good hat."
      - "CASH: It was. That's why."
    effects: {honor: 2, trust: 2, flags_set: [barty_hat]}
  - key: c
    label: "Don't ever do it again."
    line: "CASH: Don't ever do that again. That's an order."
    reply:
      - "BARTY: (gravely) You can't give me orders, sir. You're the parcel."
      - "CASH: (beat) Then please."
      - "BARTY: (after a moment) ...I'll think about it. I'll be a cactus while I think."
    effects: {flags_set: [barty_asked]}
```

### 5. The Telegraph Room (Look Vigilant)
Switch to **Hen**, with **Corny** as partner (short playable section; Cash stays in the Infirmary,
then joins at Objective 6).

**Mechanic: Look Vigilant.** The fifth floor is full of awake agents. Nobody here suspects anyone
who looks awake; everyone suspects anyone who looks tired. Hen moves among the keys with a document
held up. Holding `[VIGILANT]` (stand straight, eyes wide, pencil poised) makes her invisible to
casual glances; moving too fast, yawning (a random prompt when she's been holding vigilant more than
20 s), or lingering by one operator breaks it. The target: find the operator whose key is sending a
message that isn't on the outgoing log.

- **Corny** is the comedy partner: he is magnificent at Look Vigilant. He has been practising for
  two years. Agents stop and admire his posture.
  > **AGENT** (passing Corny): "Gosh. Look at *you*."
  > **CORNY:** Certainly.
- Hen reads tells: a sore wrist on a man who sends too much; tea gone cold by a key that's "too busy
  to drink". She finds **DUNSTAN RAKE**, a quiet clerk at key 31, tapping Wren's revised itinerary to
  a number that isn't in the book.
  > **HEN:** *(to Corny, barely moving her lips)* Thirty-one. Fingers too hard. Ironside cuffs under the agency sleeves. He's tired.
  > **CORNY:** *(with real professional contempt)* He's *napping with his eyes open*.

### 6. Rake runs (chase and rooftop gunfight)
Rake sees Hen. He tears the tape from the key and runs for the roof. Cash (from the Infirmary
stair) joins the chase.
- **Pneumatic-tube room:** Rake shoots the main pipe; the room fills with flying brass canisters.
  Each is a small stagger hazard. (Hen: "Message for you!" as one hits an Ironside man.)
- **The roof:** an Ironside **extraction team** (four riflemen, one iron-coat) waits on the
  Merchants' Exchange roof across a six-metre gap, with a plank. Rooftop gunfight among water tanks
  (shooting a tank sprays water, knocking a man flat if he's under it), the signal mast (climb for
  height), chimney stacks. **Agents do not fight.** They arrive on the roof in a neat row and hold
  out a net under the edge, in case anyone falls, which is very Plunkett.
- If Cash took **Courtesy Rounds** or **the Persuader**, this is its first real use. With either,
  a no-kill finish is easy and pays honor +5.
- Rake gets one foot on the plank. Cash (or Hen) can shoot the plank, net him, or tackle him.

### 7. What to do with Rake
**[RAKE on the roof, soaked, the tape in his fist. WREN arrives, not out of breath, carrying an
umbrella, which he holds over Rake.]**

> **RAKE:** He's paying three hundred a week. Do you know what the agency pays?
> **WREN:** Yes. I set it.

```choice
id: ch7_never_nap.rake
prompt: "WREN: The agency will defer to you, sir. It's your delivery he sold."
witnesses: [chr_hen, chr_corny, chr_captain]
options:
  - key: a
    label: "Hand him to the law."
    tag: kind
    line: "CASH: Give him to the Marshal. In good order."
    reply:
      - "WREN: (to Rake, kindly) You'll be delivered in good health, good order and evening dress, Mr. Rake. We have one in your size. We have one in every size."
      - "(If Bligh is in Grand Terminus: she collects him herself. BLIGH: 'Count one: selling a man's itinerary. That's not a count. Making it one.')"
    effects: {honor: 5, flags_set: [rake_to_law]}
  - key: b
    label: "Feed Coldwell a lie."
    line: "CASH: He sends one more message. Ours."
    reply:
      - "HEN: (taking the tape) What do we tell Coldwell?"
      - "CASH: That I'll be at the Clarion tomorrow morning. Not tonight."
      - "CORNY: (writing it, beautifully) Certainly."
      - "RAKE: (tapping it out on Wren's portable key, miserable) He'll know."
      - "WREN: He won't. You've always had very honest fingers, Mr. Rake. That's what he's paying for."
    effects: {flags_set: [false_itinerary, rake_to_law]}
  - key: c
    label: "Let the Captain ask."
    line: "CASH: Captain. He's yours."
    reply:
      - "CAPTAIN: (crouching to Rake's level) My husband's buried under a railroad, Mr. Rake. Tell me where Coldwell will be the morning of the roll call and you'll go to jail. Don't, and I'll tell you the story about my husband. It's long."
      - "RAKE: (after one look at her) ...The Terminal. He'll be at Union Terminal. He said it's where all lines end."
      - "CAPTAIN: (standing) So do some men's careers."
    effects: {trust: 2, flags_set: [rake_to_law, knows_coldwell_terminal]}
```

**Mission complete.** On the way out, Whimbrel fills in the visitors' book: *"Departed 11:42. In good
order."* Pomfrey, at the door, hands Cash a sandwich. "For the Clarion, sir. Newspapers are dry."

---

## Fail conditions
- Cash, Hen or Corny killed.
- Hen's cover broken three times in the Telegraph Room: Rake bolts early (no fail; the chase starts
  from the fifth floor with fewer Ironside on the roof, but the extraction team has a head start).
- Rake escapes across the plank: mission completes; `rake_to_law` is not set; Wren: "Then we shall
  simply have to be on time *despite* him. We usually are."

## Optional and ambient lines
- **WHIMBREL** (to anyone loitering): "Are you waiting, or are you staying? We have a form for each."
- **AGENT** (in a corridor): "Have you seen the Founder sleep?" **OTHER AGENT:** "Nobody's seen the Founder sleep." **FIRST AGENT:** "I meant *ever*." **OTHER AGENT:** "...So did I."
- **NUTLEY** (if the player lingers at the racks): "That's a bola. It's for legs. It's for *kind* legs."
- **MATRON WOOL** (to Barty, ambient): "You are not to impersonate the patient in the next bed." **BARTY:** "He looks so peaceful." **MATRON WOOL:** "He's a *mannequin*, Agent Finch."
- **The Archive** (optional detour, seventh floor): Cash's shelf. Forty-one volumes. Volume 1 is his christening. Volume 41 is last week. There is a photograph in volume 29 of Biscuit, captioned *"Subject's horse. Too shiny."*
- **CORNY** (on the stairs, to Cash, privately): "She wrote 'Responsive'. Thirty-two years she's never changed a status. I don't know what to do with it, sir." **CASH:** "Keep it." **CORNY:** "Certainly."

## Cover / honor
| Event | Trust | Honor |
|---|---|---|
| Visitors' book: Calloway (rough) | +1 | |
| Plan: Captain / agency / merged | +5 / -2 / +2 | 0 / +2 / 0 |
| Barty: better than me / the hat / don't again | 0 / +2 / 0 | +2 / +2 / 0 |
| Rooftop no-kill | | +5 |
| Rake: law / lie / Captain | 0 / 0 / +2 | +5 / 0 / 0 |

## Rewards
- **One non-lethal item** (Courtesy Rounds ammo type, 60 rounds and a recipe at any city gunsmith;
  or the Persuader attachment; or 6 chamomile tins). The other two go into the gang's AI loadouts
  for the rest of the chapter (Lettie uses Courtesy Rounds from her rifle; Hob carries the
  Persuader; Dee carries chamomile, "for the stew").
- **Drill lessons** (escort behaviour flags).
- `false_itinerary`: in `ch7_stop_press`, the Clarion's Ironside guard is halved and arrives late.
- `knows_coldwell_terminal`: one Captain line at the start of `ch7_union_terminal` ("Rake said
  he'd be here. Rake was right. I'll write him a letter."). Optional.

## Notes for builders
- **Courtesy Rounds** data for the gunplay team: muzzle velocity about 55% of the standard load,
  projectile mass about 60%, steep drop past 30 m, no penetration, guaranteed knockdown (non-lethal
  "laid out" state, 20 to 40 s) on torso hits within 20 m. Headshots count as knockdown, not kill.
  Available for every revolver and rifle the player owns. Stores at city gunsmiths after this
  mission.
- **The Persuader:** under-barrel attachment slot; projectile with a 4 m spread radius at 12 m;
  entangles for 8 s.
- **Look Vigilant** is a reusable social-stealth mode for any interior with "awake" crowds (agency
  buildings, the Convention floor before roll call).
- Mrs. Plunkett's eyeline must never meet Cash's in this mission. If the player walks into her line
  of sight, she turns a page.
