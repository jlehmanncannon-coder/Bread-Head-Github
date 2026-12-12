# ch7_the_big_city: The Big City

| Field | Value |
|---|---|
| Chapter | 7, mission 1 |
| Giver | the Captain |
| Start | Grand Terminus canal docks (Tallow Basin), arriving by Bottomfeeder flatboat |
| Prerequisites | Chapter 6 complete (`ch6_settling_accounts`, gang reunited via `ch6_the_vote`) |
| Unlocks | `ch7_the_velvet_hand`, `ch7_measured` (either order); the Grand Terminus hub; trams; Quarrender's (gun upgrades tier 3) |
| Gang present | the Captain, Lettie, Pip, Dee, Hob, Pratt, Goldie, Nell, Rufus, Corny, Sergeant (Deacon, Hen, Wick and the twins stay with the flatboat and appear at the end) |
| Teaches | city traversal, **trams** (fare, boarding a moving car, riding the outside rail), city shops, **gun upgrades tier 3** (engraving, custom parts), the **city foot chase** (crowd density, tram hops), the Grand Terminus Constabulary (denser law response) |
| Length | 22 to 30 minutes |
| Reason to exist | Turns the map's biggest place into a place the player knows. Flips the gang dynamic: for the first time Cash is the local, the guide, and the one most frightened. |
| Best laugh | Séverine: "You hold a revolver like a fish knife, darling." |

## State on entry
Cover is retired (bible 6.1); this chapter tracks **Trust** and honor. Habit Checks still fire, but
nobody is fooled any more, so they score small Trust deltas (the gang likes the real him, within
reason) or local effects, as marked. Variables read here: `trust`, `romance_clementine`,
`virgil_fate`, `corny_status` (agent / resigned).

## Location: Grand Terminus
The metropolis of the Gilded Delta and the end of every H.T. line. Districts the player sees in this
mission, each added to the map as the tram passes: **Tallow Basin** (canal docks, warehouses, the
Bottomfeeders' mooring), the **Merchants' Quarter** (covered market, rooftops, laundry lines),
the **Grand Boulevard** (gaslit, tramlines, the Exposition banners), **Union Terminal** (iron and
glass), the **Palace of Progress** (the Exposition hall and Convention floor, dome under
scaffolding), the **Territory Courthouse**, the **Railway Club**, the shuttered **Imperial Opera
House**, **Larkspur Crescent** (old money; the Harrowgate townhouse is No. 1), and the **Cathedral of
St. Ignace** (Cash was christened here).

---

## Part 1: Arrival

**[TITLE CARD, white on black, a single slow piano note under it:]**
> GRAND TERMINUS. ALL LINES END HERE.

**[Dawn. Fog on the canal. OPHELIA GRISTLE poles the Bottomfeeders' long flatboat under a stone
bridge and out into Tallow Basin. The city rises out of the mist in layers: warehouses, then
chimneys, then a dome, then more dome. The gang, seated on crates, look up. And up. Sergeant
whines.]**

> **HOB:** *(softly)* Friend. That's a lot of building.
> **RUFUS:** I got lost in Adequate once. Adequate's got one street.
> **GOLDIE:** *(delighted, staring at the dome scaffolding)* Look at all that iron. You could bring that whole thing down with eleven sticks. *(beat)* Twelve. It's a big dome.
> **CAPTAIN:** Nobody is bringing anything down, Marigold.
> **GOLDIE:** I'm only counting.

**[CASH sits at the stern with his hat pulled very low. He is the only one not looking up. LETTIE
notices.]**

> **LETTIE:** You've been here.
> **CASH:** I was christened here.
> **LETTIE:** Which building?
> **CASH:** *(not looking)* The one with the bells.
> **LETTIE:** They've all got bells.
> **CASH:** The one with the *most* bells.

**[OPHELIA ties up at the quay.]**

> **OPHELIA:** Tallow Basin. The current says I can wait three days. The Harbour Board says I can wait one. I'll be here two, out of spite. *(to Cash)* City's got a tell too, rich boy. It smiles at money and counts the spoons after.
> **CAPTAIN:** *(standing on a crate, addressing the gang)* Children. Eleven weeks ago this was a city we robbed from a distance. Today we walk in through the front. Step Twelve: we deliver the heir. *(beat)* We deliver him *clean*, on *time*, and with every one of you still breathing. That's Step Twelve, part one.
> **GANG:** *(flatly)* Step Twelve, part one.
> **CAPTAIN:** There are going to be parts.

### 1. The posters
**[Objective: **Follow the Captain to the Boulevard.** The quay opens onto a street plastered with
fresh bills. Every third one is a lithograph of CASH, age twenty-three, in a velvet collar,
looking noble and slightly ill. The caption: *THE CONVENTION AWAITS. WILL THE HEIR APPEAR?
Souvenir Edition, 5¢.*]**

> **PIP:** *(tearing one off a wall)* CASH. It's you. You've got a *collar*.
> **NELL:** That's a nice lithograph. Steel plate. Four colours. Somebody paid for that.
> **CASH:** Somebody did.
> **DEE:** *(studying it, then him)* You were thinner. You looked like you'd never had stew.
> **CASH:** I hadn't.
> **DEE:** It shows.

**[A NEWSBOY, TOBIAS "TOBY" MAPES, nine, with a voice built for distance, works the corner.]**

> **TOBY:** *CLARION!* HEIR EXPECTED IN CITY! BOOKMAKERS REVISE TO FOUR TO ONE! *CLARION!* MARSHAL'S MEN ON EVERY BRIDGE! PLUNKETT AGENCY "CONFIDENT", "PUNCTUAL"! *CLARION!*

```choice
id: ch7_the_big_city.newsboy
prompt: "TOBY: Clarion! Two cents! Heir expected in city!"
witnesses: [chr_captain, chr_lettie, chr_pip, chr_dee]
options:
  - key: a
    label: "Buy one. Pay correctly."
    tag: rough
    line: "(CASH holds out his palm to DEE without a word. DEE puts two pennies in it. CASH gives them to the boy. Exactly two.)"
    reply:
      - "TOBY: Ta, mister."
      - "(A pause. The gang look at each other. PIP starts clapping. HOB joins in. Then everyone.)"
      - "CASH: (taking the paper, gravely) It was two cents. It said two cents."
      - "DEE: We're very proud of you."
    effects: {trust: 2, money_usd: -0.02, flags_set: [bought_clarion]}
  - key: b
    label: "Buy the whole stack."
    line: "CASH: All of them. (He hands over a ten-dollar banknote.)"
    reply:
      - "TOBY: (staring at it) Mister, I can't break that. Nobody on this street can break that."
      - "CASH: Then keep it and take the morning off."
      - "TOBY: (running) I'M TAKING THE MORNING OFF!"
      - "CAPTAIN: (watching him go) That boy's going to tell every newsboy in the city a tall man with a crooked hat gave him ten dollars."
      - "CASH: ...Ah."
    effects: {honor: 2, money_usd: -10, flags_set: [newsboy_tipped]}
  - key: c
    label: "Keep your head down."
    tag: deflect
    line: "(CASH tilts his hat lower and walks past.)"
    reply:
      - "TOBY: (to the next customer) HEIR SAID TO BE TALL, GRIM, AND 'WALKS LIKE HE OWNS THE PAVEMENT'! (beat) He might, an' all. Two cents!"
      - "LETTIE: (to Cash, dry) You do walk like that."
    effects: {}
```

---

## Part 2: The tram

**[The Boulevard. Electric trams in maroon and gilt, H.T. crest on every side, slide along the
rails with a hiss and a blue spark overhead. NELL stops dead.]**

> **NELL:** No horse.
> **HOB:** No horse.
> **NELL:** *(reverent)* It's going on its own. On a *wire*. Cash. What's the top speed.
> **CASH:** Fourteen miles an hour on the flat. Twenty-two down the Boulevard if the brakeman's careless. My father fired one for doing it.
> **NELL:** *(hand on heart)* I want to meet him.
> **CASH:** He's in the cemetery by the river.
> **NELL:** The brakeman?
> **CASH:** My father.
> **NELL:** *(beat)* I meant the brakeman, but I'm sorry about your father.

### 2. Boarding (tram tutorial)
- Objective: **Catch the Number 9 to the Merchants' Quarter.** Trams stop at posted halts, or can be
  boarded on the move from the rear platform (sprint alongside, `[INTERACT]` to grab the pole; a
  missed grab is a stumble, not damage). The fare is a nickel. Fare-dodging is a systemic
  misdemeanour (conductors shout; a constable may follow up).
- Riding: stand inside (safe, slow camera), on the rear platform, or on the **outside rail** (a free-aim
  position used in combat later in the chapter). The tutorial prompts all three.

**[CONDUCTOR OSGOOD PELL, sixty, magnificent moustache, ticket punch on a chain, guards the rear
platform as if it were a border.]**

> **PELL:** Nickel a head. Dogs ride free if they sit. Horses do not ride at all, no matter how they look at me.
> **HOB:** *(to Turnip, outside)* He doesn't mean it, friend.
> **PELL:** I mean it entirely.

[HABIT CHECK: walk past the conductor as if someone else has paid / stop and pay your own fare | refined: Trust -1, Pell: "Sir. SIR. In this city the Harrowgates own the trams, sir, not the *passengers*." / rough: Trust +1, Pell punches the ticket with real satisfaction]

> **PELL:** *(punching tickets down the row, then stopping at the Captain)* Destination?
> **CAPTAIN:** The Merchants' Quarter.
> **PELL:** Purpose of visit?
> **CAPTAIN:** We're delivering a parcel.
> **PELL:** *(looking at the parcel; the parcel is Cash)* Hm. Mind it doesn't get damaged.

### 3. The tour (on-rails ride, free look)
**[The tram runs the length of the Grand Boulevard. As each landmark passes, the camera eases toward
it and it's added to the map. CASH narrates, quietly, against his own will. The gang listen.]**

- **Union Terminal.** **CASH:** "Union Terminal. Forty-one platforms. The clock was a gift from a Belgian railway. It's four seconds slow. It's always been four seconds slow. My father had a man whose whole job was to know that."
- **The Palace of Progress.** **CASH:** "That's where it is. The Convention." *(The gang go quiet.)* **PIP:** "It's got flags." **CASH:** "It's got four hundred and twelve flags." **CAPTAIN:** *(very still)* "Four hundred and twelve." *(This is the number in her coffee can. Nobody says so. Let it sit.)*
- **The Territory Courthouse.** **PRATT:** "*Justitia omnibus.* Justice... for all the omnibuses." **CASH:** *(a long, visible struggle)* [HABIT CHECK: correct him / let it go | refined: Trust 0, Pratt: "Say it. Go on. I can see it in your neck." Cash: "For everyone." Pratt: "Thank you. I'm keeping the buses." / rough: Trust +1, Pratt glances over, oddly touched that he didn't]
- **The Railway Club.** **CASH:** "The Railway Club. My father's club. My grandfather's club. They have a chair in the window that only a Harrowgate is allowed to sit in." **LETTIE:** "Have you sat in it?" **CASH:** "I was nine. I was sick in it." **LETTIE:** "Good."
- **The Imperial Opera House** (boarded up, posters peeling). **CASH:** "Shut since the spring. Somebody stole the chandelier." **GOLDIE:** "The whole chandelier?" **CASH:** "During *Act Two*." **GOLDIE:** *(respectfully)* "Hm."
- **The Cathedral of St. Ignace.** **CASH:** *(very low)* "That one." **LETTIE:** "The one with the most bells." **CASH:** "Yes."
- **Larkspur Crescent** (the tram passes the end of it; a white house with green shutters at No. 1).
  **CASH says nothing at all.** The camera holds on No. 1 for three seconds. An upstairs curtain moves. *(This is set-up for `ch7_mother`. No dialogue. Lettie looks at Cash, then at the house, and says nothing either.)*

> **PELL:** *(calling)* Merchants' Quarter! Mind the step! Mind your purses! Mind the gentleman in the bowler, he's been on since Tallow Basin!
**[Everyone turns. On the back seat, in a bowler, reading a *Clarion* upside down, is AGENT BARTY
FINCH, in a fake beard.]**
> **BARTY:** I am not Agent Finch. I am a commuter.
> **CASH:** Morning, Barty.
> **BARTY:** *(lowering the paper, hurt)* Sir, I have a *season ticket*.

---

## Part 3: Quarrender's (gun upgrades tier 3)

**[Objective: **Visit the master gunsmith.** A narrow shop on Cutler's Row in the Merchants'
Quarter. Gold leaf on the window: *I. QUARRENDER. GUNMAKER & ENGRAVER. BY APPOINTMENT.* Inside:
walnut, brass, a single lamp, a long bench, and ISIDORE QUARRENDER, seventy, loupe in one eye,
who does not look up.]**

> **QUARRENDER:** We're closed to anyone who calls it a shooting iron.
> **CAPTAIN:** *(to the gang, hand up)* Nobody call it anything.
> **CASH:** *(laying his revolver on the bench)* It jammed at Coffin Bend in the spring. A woman in Adequate fixed it.
**[QUARRENDER looks at the revolver. He takes the loupe out. He puts it back. He picks the gun up
like a man lifting an injured bird. He turns it to the light where the crest used to be.]**
> **QUARRENDER:** I engraved this. Eighteen eighty-four. For a young man's twenty-first birthday. It took me five months. *(beat)* Somebody filed my crest off. Badly. With love.
> **CASH:** That's what she said.
> **QUARRENDER:** I know. She wrote to me. *(He produces a letter from a drawer.)* "Mr. Quarrender. A man came in with your work. He has ruined it. He is very nice. Please don't be cross. O. Brandt, Adequate." *(He puts the letter away with care.)* I have been cross for six months. Sit down.

### 4. The bench (upgrade tutorial, tier 3)
- Unlocks the tier 3 categories for every weapon the player owns: **engraving** (cosmetic, plus a
  small handling bonus on presentation-grade guns, per gunplay design), **custom parts** (match
  cylinder, set trigger, gain-twist barrel, hand-fitted action), **grips** (ivory, stag, walnut
  burl), **finishes** (case-hardened, nickel, blued). Exact stats: `data/weapons/`.
- Scripted first purchase: Quarrender insists on **one free service**, "for the honour of the work".
  The free service is the choice below. Further upgrades are paid at normal tier 3 prices.
- **Quarrender's bench barks** (while the player browses):
  - "Don't touch the burl. The burl touches *you*, when it's ready."
  - "A set trigger is a promise. It goes off when you mean it. Most men don't mean anything."
  - "That rifle was in the family armoury. I'd know that checkering in the dark. I have, in the dark. Long story. Power cut."
  - *(to Goldie, who has picked up a cartridge)* "Madam. Put it down slowly and tell me your name so I can put it on the list."
  - *(to Pip)* "No, child. Slingshots are not guns. They are an attitude."

> **QUARRENDER:** The crest. I can recut it. The winged locomotive over the H. As it was.
**[Behind Cash, the gang go still. Everyone in this room has spent years hating that crest.]**

```choice
id: ch7_the_big_city.crest
prompt: "QUARRENDER: I can recut it. The winged locomotive over the H. As it was."
witnesses: [chr_captain, chr_lettie, chr_pip, chr_dee, chr_hob, chr_pratt, chr_goldie, chr_nell, chr_rufus, chr_corny]
options:
  - key: a
    label: "Recut the crest."
    tag: refined
    line: "CASH: Put it back. It's my name. I should carry it where people can see it."
    reply:
      - "QUARRENDER: (quietly) Five months, sir. I'll do it in one night."
      - "CAPTAIN: (after a long moment) ...Well. At least you'll stop hiding it in your holster."
      - "PRATT: Nomen est omen. (beat) That means 'the name's a... gnome'."
    effects: {trust: -2, honor: 3, flags_set: [revolver_crest_restored]}
  - key: b
    label: "Engrave the gang's mark."
    line: "CASH: Not that. Cut something else. A list. Grim particulars."
    reply:
      - "QUARRENDER: (pen already moving) A list of what?"
      - "CASH: (turning to the gang) Names. Theirs."
      - "(QUARRENDER engraves sixteen names in letters the size of rice grains along the barrel. The CAPTAIN reads hers through the loupe and doesn't say anything for a while.)"
      - "RUFUS: You spelled 'Lucky' with one K. (beat) That's right. That's how you spell it."
    effects: {trust: 5, flags_set: [revolver_gang_names]}
  - key: c
    label: "Engrave Biscuit."
    line: "CASH: Leave the scar. Put a horse on the other side. A golden one. Plain name."
    reply:
      - "QUARRENDER: A horse. On presentation-grade steel. (He considers. He nods.) It's a better design than the crest. Don't tell anyone I said so."
      - "HOB: (looking out the window at Biscuit, then back) She'll want to see it."
      - "(Later, outside: HOB holds the revolver up to Biscuit's nose. Biscuit sniffs it, and looks, for one second, extremely pleased with herself.)"
    effects: {trust: 2, flags_set: [revolver_biscuit_engraved]}
```

---

## Part 4: The pickpocket

**[Out on Cutler's Row. The covered market is in full cry: fish, flowers, tin, cloth, a man selling
souvenir heir-lithographs at a nickel each and "the heir's own handkerchief" at a dime. PIP stops at
a stall to buy a Palace of Progress snow globe. A girl in a too-big velvet jacket bumps him,
apologises beautifully, and is gone.]**

> **PIP:** *(patting his pockets)* My slingshot. MY SLINGSHOT. Cash! She took my— the one from Brandt's, the first one—
> **CASH:** Which way?
> **PIP:** *(pointing at everywhere)* THAT WAY.

### 5. The foot chase
- Objective: **Catch the pickpocket.** A city foot chase through crowd density: market aisles
  (vault stalls, slide under awnings), a laundry court (clotheslines as drop shortcuts), a moving tram
  (she hops it; the player must catch it at a run), and onto the roofs of the Merchants' Quarter
  (a short preview of the rooftop routes used in `ch7_terminus_by_night`).
- She cannot be shot (the prompt is disabled: "*She's a child, Cash.*"). Tackling, cornering, or
  cutting her off with a tram hop all work. The Constabulary will join if the player knocks over
  more than three stalls. Pip follows on foot, out of breath, the whole way.
- **JUNIPER VALE** (fourteen, the pickpocket) barks:
  - "Sorry! Pardon! *Terribly* sorry!" *(she apologises to every person she shoves, with perfect diction)*
  - "You run like a gentleman! Elbows in! Who taught you that?"
  - "That's a nice watch chain, mister. Don't worry, I'm busy."
  - *(boarding the tram)* "Fare's paid! He's paying!" *(Pell, to Cash, as he lands on the platform: "Nickel.")*
- **PIP** barks: "Give it BACK! It's got my NAME on it! It's got a P on it!" / "Cash, she's on the ROOF, how is she on the ROOF" / *(falling behind)* "I'm fine! Go on! I'm having a sit!"
- **STALLHOLDERS:** "Not the oranges!" / "Oi! That's the heir's handkerchief!" "It's a *souvenir*, Edna!" / "Two cents for the dent, sir, I'll take it in coin!"

**[The chase ends in a rooftop dead end above Fountain Court. JUNIPER turns, cornered, slingshot in
hand. Then she drops neatly through a skylight. CASH follows. He lands in a café, among the
breakfast tables, on his feet. At the best table, by the window, a woman in grey silk and a veil is
holding Pip's slingshot up to the light like a jeweller.]**

---

## Part 5: Madame Séverine

> **SÉVERINE:** Juniper, darling. You're getting slow. He nearly had you on the tram.
> **JUNIPER:** He paid my fare.
> **SÉVERINE:** *(to Cash, without looking up)* Did he? How rare. Sit.

**[She lowers the slingshot and looks at him. She counts, aloud, on her gloved fingers.]**

> **SÉVERINE:** One. *(the boots)* Two. *(the shoulders)* Three. *(the way he's standing, waiting to be shown to a chair)* Four. *(beat)* Old money. Very old. Pre-war. Which war? All of them.
**[PIP and the CAPTAIN arrive through the café door, panting. The rest of the gang crowd in behind.]**
> **CAPTAIN:** We know.
> **SÉVERINE:** *(a little deflated)* Oh. You know. *(to Cash)* Well, that's no fun at all. *(brightening, a little)* Still. You hold a revolver like a fish knife, darling.
> **CASH:** I'm holding it like a revolver.
> **SÉVERINE:** You're holding it like it might be served with a sauce. Madame Séverine Lisle. The Velvet Hand. We rob the rich, mostly over dinner. And you are Cornelius Harrowgate, who robs his own family in a hat. Everyone in my profession has a small lithograph of you. We pass it around. *(She gives Pip back the slingshot, with a little bow.)* Juniper was testing your boy's pockets. He passed. He has nothing in them.
> **PIP:** *(clutching the slingshot)* ...Thank you, ma'am.
> **SÉVERINE:** "Ma'am." Oh, he has manners. Where did he get *those*?
**[Everyone looks at Cash. Pip looks at Cash. Cash looks at the ceiling.]**

### 6. Juniper
**[JUNIPER leans on the counter, eating a stolen pastry.]**

```choice
id: ch7_the_big_city.juniper
prompt: "SÉVERINE: What shall we do with Juniper? She did steal from a child. I'd be cross, if it weren't so tidy."
witnesses: [chr_captain, chr_pip, chr_lettie]
options:
  - key: a
    label: "Let Pip decide."
    tag: kind
    line: "CASH: It was Pip's slingshot. Pip decides."
    reply:
      - "PIP: (panicking at the responsibility) I— She— (beat) Can you teach me how you got it out of my pocket?"
      - "JUNIPER: (grinning) Two lessons. A nickel each."
      - "CAPTAIN: Absolutely not."
      - "PIP: (later, whispering) Juniper says one lesson's free if you're quick."
    effects: {trust: 2, loyalty: {chr_pip: 2}, flags_set: [pip_juniper_friends]}
  - key: b
    label: "Hire her."
    line: "CASH: She's fast, she's polite and she knows the roofs. We could use her."
    reply:
      - "JUNIPER: For what?"
      - "CASH: Watching. Running. Telling us where the grey coats are."
      - "SÉVERINE: (amused) He's poaching my staff in my own café. How very Harrowgate."
      - "JUNIPER: Twenty cents a day and a hat."
      - "CASH: Is that a lot?"
      - "LETTIE, DEE, NELL: (together) No."
    effects: {money_usd: -1, flags_set: [juniper_hired]}
  - key: c
    label: "Hand her to a constable."
    tag: cruel
    line: "CASH: There's a constable outside. Theft's theft."
    reply:
      - "SÉVERINE: (a very small sigh) And there it is. The family face."
      - "(JUNIPER is gone before the constable gets in the door. So is the pastry. So, it turns out, is the CAPTAIN's spyglass.)"
      - "CAPTAIN: (patting her coat) ...Children. Has anyone seen my—"
    effects: {honor: -2, trust: -2, flags_set: [captain_spyglass_stolen]}
```
- `juniper_hired`: Juniper appears as a systemic informant in the Grand Terminus hub (marks Ironside
  patrols on the map) and gives one scripted warning in `ch7_terminus_by_night`.
- `captain_spyglass_stolen`: Séverine returns it at the start of `ch7_the_velvet_hand`, "polished".

### 7. The heirlooms
> **SÉVERINE:** Now. Business. You are carrying, I would guess, in that saddlebag, a signet ring, a gold christening cup with a dent in it, and a watch that belonged to a dead man and still keeps his time.
> **CASH:** *(beat)* The bishop dropped the cup.
> **SÉVERINE:** Of course he did. I can move all three by tonight. Quietly. Quite a lot of money. Or you can keep carrying your whole family around in a bag, like a snail with a grudge.

```choice
id: ch7_the_big_city.heirlooms
prompt: "SÉVERINE: I can move all three by tonight. Quite a lot of money."
witnesses: [chr_captain, chr_lettie, chr_pip, chr_dee, chr_pratt]
options:
  - key: a
    label: "Sell them."
    line: "CASH: Sell them. The money goes in the Captain's coffee can."
    reply:
      - "SÉVERINE: Eighteen hundred, less my third. Twelve hundred dollars."
      - "CAPTAIN: (startled) How do you know about the coffee can?"
      - "CASH: Dee told me."
      - "DEE: Hen told me. Hen knows everything."
      - "CAPTAIN: (a long breath; she doesn't argue) ...It goes in the can. It's not for me. It's for the farm."
      - "CASH: I know what it's for."
    effects: {trust: 4, flags_set: [heirlooms_sold, coffee_can_1612]}
  - key: b
    label: "Keep them."
    line: "CASH: No. They're not for sale. I'm not sure what they're for yet."
    reply:
      - "SÉVERINE: Sentimental. How terribly middle class of you."
      - "CASH: It's the watch. It's still on his time."
      - "SÉVERINE: (more gently than she means to) Then it's the only thing in this city that is. Keep it wound."
    effects: {flags_set: [heirlooms_kept]}
  - key: c
    label: "Give them to Pip."
    tag: kind
    line: "CASH: (handing the watch to Pip) Hold this. The ring and the cup too. You're the one who copies everything I do. Copy that."
    reply:
      - "PIP: (holding the watch with both hands) Is this real gold?"
      - "CASH: It's real everything."
      - "PIP: (gravely, imitating Cash's gravel voice, failing) I'll guard it with my life."
      - "DEE: You'll guard it with your pocket and you'll button it."
      - "SÉVERINE: (to Juniper, low) Don't even think about it. That one's had a hard week."
    effects: {honor: 3, trust: 3, loyalty: {chr_pip: 3}, flags_set: [heirlooms_to_pip]}
```
- `heirlooms_to_pip`: Pip wears the watch for the rest of the game. In `ch7_roll_call` he checks it
  aloud for the closing gavel ("Four minutes! It's on your dad's time, so it's *right*!").

> **SÉVERINE:** *(rising, collecting her gloves)* Come to the Opera House tonight. The stage door. You'll want passes into the Convention, and you won't get them by asking. We'll talk about the Railway Club.
> **CASH:** I'm a member of the Railway Club.
> **SÉVERINE:** *(delighted)* I know, darling. That's the plan.

**[She leaves. JUNIPER leaves with her, then comes back for the rest of the pastries, then leaves
again.]**

### 8. Tallow Basin, evening
**[Back at the flatboat. DEACON, HEN, WICK and the TWINS have spent the day on the quay. Deacon has
his bad leg up on a crate. The CAPTAIN tells the day's story to them, briefly. The scene is short.]**

> **HEN:** *(to Cash)* You walked fast all day. Hat low. Head down.
> **CASH:** It's a big city.
> **HEN:** You weren't hiding from the city.
> **DEACON:** *(slowly)* That reminds me of a man I knew. Came back to the place he was born, and walked around it all day with his hat down so it wouldn't recognise him. Then it did anyway. *(beat)* Turned out it was glad to see him.
> **LETTIE:** Was it you?
> **DEACON:** Not this time. *(nods at Cash)* Not yet.
> **WICK:** *(waking with a start)* I knew this city when it was a ferry and a grudge.
**[The TWINS start tuning. Somewhere across the water, the bells of St. Ignace ring the hour. Cash
counts them under his breath. Fade.]**

**Mission complete.**

---

## Fail conditions
- **Losing the pickpocket**: the chase does not fail; if Juniper breaks line of sight for 20 s, Pip
  shouts her position from a rooftop he should not be on ("She went in the CAFÉ! Also I'm stuck!").
- Killing a civilian or a constable: mission fail ("*That's not how you deliver a parcel.*").
- Shooting near Séverine's café: she leaves; scene replays from the skylight.

## Optional and ambient lines
- **CONDUCTOR PELL** (any tram, systemic, unlocked here): "Nickel. Nickel. You, sir, nickel. You, dog, sit." / "This is a tram, not a stagecoach. Nobody robs a tram." *(beat)* "Nobody has *yet*." / *(if the gang ride together)* "I've a feeling about you lot. A *municipal* feeling."
- **STREET HAWKER** (Boulevard): "Heir lithographs! Heir handkerchiefs! Heir's own hair, five cents a curl! It's not his hair! It's *lovely* hair!"
- **CONSTABLE** (systemic greet, Grand Terminus Constabulary): "Move along." / "Lovely morning for it, sir. Whatever it is." / "Nice horse. Too nice. Move along."
- **GOLDIE** (passing a hardware shop): "Cash. Cash. They sell it in *tins* here."
- **NELL** (at every tram): "Fourteen on the flat. Twenty-two downhill. I'm going to do twenty-five."
- **RUFUS** (at a fountain): "Got splashed by a statue. Not a mean statue."
- **CORNY** (if `corny_status == agent`, passing a dove-grey office with an open-eye sign): "That's the regional office. *(beat)* I should really drop in. *(He doesn't.)*"
- **POSTER** (on a hoarding): *LOST: ONE HEIR. Answers to whistle.* *(joke_poster_13, now with a fresh coat of paste and someone's handwritten addition: "SEEN ON TRAM 9. PAID FARE.")*

## Cover / honor
Cover is retired; Trust replaces it.

| Event | Trust | Honor |
|---|---|---|
| Newsboy: pay correctly / buy the stack / head down | +2 / 0 / 0 | 0 / +2 / 0 |
| Habit Check, tram fare: refined / rough | -1 / +1 | |
| Habit Check, Pratt's Latin: refined / rough | 0 / +1 | |
| Crest: recut / gang names / Biscuit | -2 / +5 / +2 | +3 / 0 / 0 |
| Juniper: Pip decides / hire / constable | +2 / 0 / -2 | 0 / 0 / -2 |
| Heirlooms: sell to the can / keep / give to Pip | +4 / 0 / +3 | 0 / 0 / +3 |

## Rewards
- Gun upgrades tier 3 at Quarrender's; one free service (the crest choice).
- Grand Terminus hub map, tram network (fast travel between halts for a nickel).
- Collectible: **Souvenir Heir Lithograph** (*joke_poster* style item; Pip keeps one regardless).
- Money: $1,200 to the Captain's coffee can (if sold; the can now holds $1,612; this is a gang fund, not
  Cash's wallet).
- `juniper_hired` informant service (if chosen).

## Notes for builders
- Tram system: electric trams on fixed lines with overhead wire (trolley pole). The same vehicle is the
  runaway tram in `ch7_terminus_by_night`; build its outside rail as a first-class cover/aim position.
- The Larkspur Crescent beat is camera-only. Do not add a prompt. Lettie's silence is the line.
- "Four hundred and twelve flags" is deliberate; the Captain's coffee can held $412 (characters.md).
  Do not lampshade it in UI or subtitles.
- Quarrender's letter from Ottilie Brandt continues `ch1_fine_craftsmanship`; keep her line "with love"
  as a quote, not a repeat.
