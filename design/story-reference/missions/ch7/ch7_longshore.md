# ch7_longshore: Longshore

| Field | Value |
|---|---|
| Chapter | 7, new mission (slots after `ch7_the_courthouse`, before `ch7_the_eve`) |
| Giver | Goldie |
| Start | the Imperial Opera House (gang hideout); the job is on the Delta waterfront: the Night Fish Market and H.T. Freight Pier No. 4 |
| Prerequisites | `ch7_the_courthouse` (and `ch7_palace_of_progress`, which gave Goldie the wall) |
| Unlocks | `ch7_the_eve` |
| Gang on the job | Goldie, Hob, Dee, Pip; Ophelia Gristle's Bottomfeeders on the water |
| Teaches / showcases | dockside heist with a big **multi-phase gunfight** (breakable ice cover, a crane swinging a cargo pallet as moving cover, dropping cargo nets, a ship's deck), **volatile cargo** (crates that explode if shot), arm-wrestling minigame, a boat extraction under harbour-police pursuit |
| Length | 28 to 35 minutes |
| Reason to exist | Goldie needs the big stuff for the Palace wall in `ch7_through_the_wall`, and in Grand Terminus only Ironside has it. Also: the gang's last proper job together before the roll, which should feel like every good job they ever pulled, and shows what Consolidation means to people who unload ships for a living. |
| Best laugh | **GOLDIE** (opening a crate of blasting gelatine, reverent): "That's not a big bang. That's a big bang's *mother*." |

**State note:** see `ch7_odds_on` (Recognition, Trust). On the waterfront nobody reads society
pages; Recognition here only rises from Ironside spotters with his description.

## Locations
- **The Night Fish Market:** a covered market on Pier Seven, open midnight to dawn. Ice stalls (cut
  river ice in sawdust), hanging cargo nets, a steam crane on rails, a tram turnaround at the
  landward end.
- **H.T. Freight Pier No. 4:** next door, behind a gate and a fence. Ironside-guarded. The coastal
  steamer *Diligence* lies alongside, unloading. Warehouse 4B holds "machine parts", which are not
  machine parts.
- **The water:** the Delta channel, the pier pilings, and a cut between piers where the Bottomfeeder
  flatboats can wait in the dark.

---

## Briefing (cutscene, the Imperial Opera House)

**[GOLDIE spreads the wall sketch from `ch7_palace_of_progress` on Dee's last tablecloth. DEE
removes it. GOLDIE spreads it on HOB.]**

> **GOLDIE:** Rubble core, iron ties, one-point-two metres. To open that like a letter I need gelatine. Blasting gelatine. Not dynamite. Dynamite's for *feelings*. This is for *architecture*.
> **CAPTAIN:** And where in this city does a lady buy blasting gelatine at night?
> **GOLDIE:** She doesn't. Ironside's had sixty crates come in on the *Diligence*. Pier Four. Tonight.
> **CASH:** What does Coldwell want with sixty crates?
> **GOLDIE:** *(cheerfully)* That's the question, isn't it! Nobody needs sixty. *I* need four.
> **HOB:** We'll need the dock crews looking the other way, friend. That's Hooks Brannock's pier. Nothing moves on that water unless Hooks says.
> **DEE:** *(handing Cash a bowl)* Eat first. You're robbing a boat. You can't rob a boat on an empty stomach. It's a different stew.
> **CASH:** *(eating)* It's the same stew.
> **DEE:** It's the same stew. I'm tired, Cash.

---

## Objectives

### 1. Hooks
**[The Night Fish Market. Gaslight, steam, crushed ice, auctioneers. On an upturned barrel sits
MOIRA "HOOKS" BRANNOCK, boss of the Pier Seven longshore gang: enormous, forearms like hams, a cargo
hook on her belt. She got the name from the hook. She also got it from what she does with the hook.]**

> **HOOKS:** You're the Particulars. I heard you'd be bigger.
> **HOB:** I'm pretty big, friend.
> **HOOKS:** You are. *(to Cash)* You're not.
> **CASH:** I'm the one who asks.
> **HOOKS:** Then ask.
> **CASH:** Pier Four. Tonight. Your crews look at the sea for twenty minutes.
> **HOOKS:** My crews look at the sea all night for a living. Twenty minutes *on purpose* costs three hundred dollars. *(She plants her elbow on the barrel.)* Or you beat me at arms and it's a hundred.
> **HOB:** *(rolling up a sleeve)* I'll—
> **HOOKS:** Not you. *(points at Cash)* The one who asks.

**Arm-wrestling minigame.** Mash `[PUSH]` to build force; hit the timing window when Hooks shifts
her grip, or lose ground. Three rounds.
- *(Cash losing)* **HOOKS:** "Soft hands. Rich-boy hands. What do you use on 'em?" **CASH:** *(straining)* "...Nothing. A man. Once a week."
- *(Cash winning)* **HOOKS:** "Oho. There's iron under the lavender."
- **PIP** *(meanwhile, at Hooks's elbow with a fishbone, tickling)*: "Nothing to see, ma'am." *(If the player lets Pip cheat, it's a guaranteed win, honor -2.)*
- **[HABIT CHECK: grip like a gentleman, thumb tucked / grip like a stevedore | Trust +1 rough]**
  Refined (default) loses the first round automatically: a gentleman's grip is all wrist. Hooks:
  "That's a handshake, darling. I've been *handshook*."

```choice
id: ch7_longshore.hooks_price
prompt: "HOOKS: You won. A hundred, then."
witnesses: [chr_hob, chr_pip, chr_goldie, chr_dee]
condition: "minigame_won == true"
options:
  - key: a
    label: "Pay the hundred."
    line: "CASH: A hundred. Fair's fair."
    reply:
      - "HOOKS: Fair's fair. My crews'll look at the sea."
    effects: {money_usd: -100, flags_set: [hooks_paid]}
  - key: b
    label: "Pay three hundred anyway."
    tag: kind
    line: "CASH: Three hundred. Buy your crews a round. Buy them several."
    reply:
      - "HOOKS: (squinting) Who overpays a longshore boss?"
      - "DEE: (from behind him) He does. He always has. He tipped a man we were robbing once."
      - "HOOKS: (slowly standing) ...You'll do. My crews won't just look at the sea. They'll look at whoever's shooting at you."
    effects: {money_usd: -300, honor: 2, flags_set: [hooks_paid, hooks_fight_with_you]}
  - key: c
    label: "Fifty, or else."
    tag: cruel
    line: "CASH: Fifty. Or we take the pier and your crews can watch."
    reply:
      - "HOOKS: (rising, unhooking the hook) Try it."
      - "CASH: (a long moment) ...A hundred's fine."
      - "HOOKS: A hundred and ten. The ten's for the face you just made."
    effects: {money_usd: -110, honor: -2, flags_set: [hooks_paid, hooks_neutral]}
```
- If the player lost the minigame: pay three hundred (or Hob offers his own savings, all forty-one
  dollars of them, and Hooks, touched, takes those and calls it square; Trust +2).

**[SPRAT, a dock kid of about twelve with a lamplighter's pole taller than he is, skids in on the
wet stones.]**

> **SPRAT:** Miss Hooks! Grey coats on Pier Four! Loads! They've got the night shift lined up and they're not *paying* 'em!
> **HOOKS:** *(very quiet)* Not paying.
> **SPRAT:** Said the H.T. was "rationalising the waterfront". Said Pier Seven's next.
> **HOOKS:** *(to Cash)* Twenty minutes, you said. Take thirty.

### 2. Into Pier Four (stealth)
- Over the fence (Hob boosts Pip; Pip unlatches the gate), or along the pilings under the pier
  (Bottomfeeder skiff drops Cash and Goldie at the ladder). Ironside sentries with lanterns; longshore
  crews standing in a sullen line under guard.
- Optional: free the night shift (cut the rope line without being seen; 8 men). Freed crewmen slip
  away into the market, and **join the fight later** if `hooks_fight_with_you` is not set.
- **Warehouse 4B:** crates stencilled *MACHINE PARTS (FRAGILE)* in the H.T. crest. Goldie, prising
  one, goes very quiet.

> **GOLDIE:** *(lifting a waxed paper cartridge, reverent)* That's not a big bang. That's a big bang's *mother*.

- On the foreman's desk: the **manifest**. Cash reads it by Goldie's lantern.

> **CASH:** "Sixty cases. Consignee: Ironside Protective Services. Purpose: Big Lonesome Branch, demolition of redundant stations. Phase Two." *(beat)* Adequate. Halfway Tank. Humble Pie Junction. Thorne's Crossing.
> **GOLDIE:** Redundant?
> **CASH:** *(folding it)* Once he has the Chair, he blows up the stations so nobody can argue there's a line to keep.

```choice
id: ch7_longshore.gelatine
prompt: "GOLDIE: Four cases is what I need. What about the other fifty-six?"
witnesses: [chr_goldie, chr_hob, chr_dee, chr_pip]
options:
  - key: a
    label: "Take four. Leave the rest."
    line: "CASH: Four. We're not an army."
    reply:
      - "GOLDIE: (sadly, patting a crate) Goodbye. Goodbye. You'd have been beautiful."
      - "HOB: Coldwell keeps fifty-six, friend."
      - "CASH: Coldwell doesn't get the Chair."
    effects: {flags_set: [gelatine_four]}
  - key: b
    label: "Sink the rest in the Delta."
    tag: kind
    line: "CASH: Four for Goldie. The rest go in the river."
    reply:
      - "GOLDIE: (genuine anguish) Fifty-six cases of— (She looks at the manifest. Thorne's Crossing.) ...Fine. FINE. I'll push."
      - "DEE: Not one station, Cash. Not one of them."
      - "(The sinking happens during the fight: a crate on the warehouse's tilting floor-hatch, Objective 4.)"
    effects: {honor: 5, trust: 5, flags_set: [gelatine_four, gelatine_sunk]}
  - key: c
    label: "Take all sixty."
    tag: rough
    line: "CASH: All of it. If it's ours he can't use it."
    reply:
      - "GOLDIE: (lighting up like a lamp) Oh, CASH."
      - "HOB: Sixty cases on a flatboat, friend. One bad bullet."
      - "GOLDIE: (hugging a crate) Nobody's going to shoot my mother."
    effects: {trust: 2, flags_set: [gelatine_all]}
```

### 3. The alarm
Whether the stealth holds or not, the alarm goes when the warehouse winch is used to lift the cases
(scripted). **ANSEL VOSK**, Ironside's harbour foreman, comes out of the *Diligence*'s deckhouse,
buttoning his coat.

> **VOSK:** Particulars. On a pier. In a city. *(He draws.)* Superintendent'll want you breathing. I'll tell him I tried.

### 4. The Fish Market fight (multi-phase gunfight)
The fight spills from Pier Four into the Night Fish Market: Ironside cut the pier gate and come
through the market at the gang, who must carry the crates (Hob two at a time, Goldie one, "like a
baby") to the cut where the Bottomfeeders wait.

**Volatile cargo.** Any gelatine case hit by a bullet has a 1-in-3 chance to detonate (8 m blast,
knockdown to 14 m). The gang's carried cases are hit by enemy fire only if the carrier is exposed.
Goldie screams instructions. Ironside know what's in the cases and are told not to shoot them, which
they forget.

**Phase 1: The ice stalls.** Ice blocks are cover that breaks (3 to 4 hits), so keep moving. Shooting
a hanging ice hook drops a block on whoever's under it. **LORCAN COYLE**, a fishmonger who has had
enough, throws fish at Ironside heads (an ally ability: `[ORDER] Lorcan` staggers one target; 3 uses).
> **LORCAN:** Not in MY market! *(a halibut)* Not with MY customers! *(a bigger halibut)*

**Phase 2: The crane.** **HAMISH GRIEVE** drives the market's steam crane on its rail. On Cash's
command he swings a loaded pallet of herring barrels across the market (moving cover; 8 s per
swing) or drops it on an Ironside position (one use). Goldie can shoot the anchor ropes of the
**hanging cargo nets**: each drops a 6 x 6 m net over whoever's underneath (pinned 10 s).
> **HAMISH:** *(from the cab, deadpan)* Where do you want it?
> **CASH:** On them.
> **HAMISH:** That's not a place. *(He drops it on them.)* ...Oh, I see.

**Phase 3: The tram turnaround.** An Ironside shotgun pair and Vosk hold the turntable where the
trams reverse. The turntable can be spun with its lever (Pip's job): the enemies on it are turned to
face the wrong way for 4 s. (Builders: this is a deliberate rhyme with the `ch7_roll_call`
turntable duel.)
- If `hooks_fight_with_you`: Hooks's longshore crew come over the sea wall with cargo hooks and
  boathooks and clear the flank. **HOOKS:** "Rationalise THIS!"
- If `gelatine_sunk`: the warehouse floor-hatch tilts and the 56 cases slide into the Delta under
  covering fire. A colossal underwater thump lifts the river by half a metre and throws every
  Ironside man on the pier edge off his feet. **GOLDIE** (watching the water bulge): "...I said I'd
  push. I didn't say they'd go *quietly*."

**Phase 4: The deck of the *Diligence*.** Vosk retreats aboard to slip her moorings and take the
remaining cases out (if `gelatine_four`). Cash boards by a mooring line. Deck fight among hatches,
a cargo boom (swing it), and the wheelhouse. Vosk duels Cash on the foredeck (a short scripted
draw: FOCUS available).
> **VOSK:** *(as they circle)* You know what they call a man like you on the waterfront? *Cargo.*
> **CASH:** On the waterfront they call me *the one who overpaid*.

**Barks.**
- **GOLDIE:** "Don't shoot near the cases! DON'T SHOOT NEAR MY MOTHER!" / "That one was a *fish*! Who threw a fish? I LOVE whoever threw the fish!"
- **HOB:** "Two cases, friend. On my back. Don't make me run."
- **DEE** (with a scattergun from behind the oyster bar): "Somebody's going to pay for these oysters and it's going to be Ironside!"
- **PIP** (on the turntable lever): "Which way? Which way? *(spinning it)* BOTH WAYS!"
- **IRONSIDE:** "Hold fire, it's gelatine— HOLD FIRE—" / "The fish man's got a *sturgeon*!" / "Who's driving that crane? WHO IS DRIVING THAT—"

### 5. Down the cut (boat extraction)
- Load the cases onto the Bottomfeeder flatboats. **OPHELIA GRISTLE** on the steering oar.
  > **OPHELIA:** You said four crates.
  > **CASH:** *(if `gelatine_all`)* I said a few things.
  > **OPHELIA:** If one of those goes off on my boat, honey, I'll be very cross for about one second.
- **Harbour police launch chase** (city wanted): two steam launches with searchlights and bells,
  plus an Ironside cutter. Pole the flatboats through the pilings under the piers (launches can't
  follow), shoot out searchlights (Lettie's rifle is not here; Cash does it), lose them in the reed
  bank at the Tallow Basin mouth. If `gelatine_all`, the flatboats are slow and heavy: one extra
  chase leg, and a scripted near-miss where a searchlight shot sparks off a case and everyone
  stops breathing.
- **Wanted resolution:** harbour police shots are non-fatal arrests (the systemic "jailed" outcome);
  Ironside shots are lethal. Builders: make the two read differently (bells vs. silence).

### 6. Tallow Basin, before dawn
**[The crates under a tarpaulin. GOLDIE sits on them with her eight fingers spread, counting
something. SPRAT has followed them here along the towpath and is standing at the edge of the
lantern light.]**

> **SPRAT:** I want to join.
> **PIP:** *(instantly, importantly)* You have to hold the horses for about a year.
> **SPRAT:** I'll hold anything.

```choice
id: ch7_longshore.sprat
prompt: "SPRAT: Can I join?"
witnesses: [chr_pip, chr_goldie, chr_hob, chr_dee]
options:
  - key: a
    label: "Go home. With this."
    tag: kind
    line: "CASH: Go home, Sprat. (He gives him what's left of the pier money.) Give that to your ma. Tell her it's from Hooks."
    reply:
      - "SPRAT: (staring at it) That's... is that a lot?"
      - "CASH: (beat) Yes. I've been told."
    effects: {honor: 2, money_usd: -40, flags_set: [sprat_home]}
  - key: b
    label: "Let Pip decide."
    line: "CASH: Ask the vice-president."
    reply:
      - "PIP: (with Captain-level gravity) Step one. You go home. Step two. You learn to read. Step three. Come and find us. We'll be on a train."
      - "SPRAT: Which train?"
      - "PIP: (looking at Cash) ...We'll let you know."
    effects: {trust: 2, flags_set: [sprat_pip]}
  - key: c
    label: "One job. Messenger."
    line: "CASH: One job. Tomorrow, you run messages for Hooks. If you see grey coats near the Palace, you run to us."
    reply:
      - "SPRAT: (already running) YES SIR."
      - "DEE: He's twelve, Cash."
      - "CASH: He was going to be there anyway. Now he's running away from it, fast."
    effects: {flags_set: [sprat_messenger]}
```

**Mission complete.**

---

## Fail conditions
- Cash killed; any gang member left down for 30 s.
- All four of Goldie's cases destroyed (detonated): fail, restart from Phase 1. ("We need FOUR. We
  need four, Cash. I can't open a wall with *regret*.")
- Killing a market civilian or longshore worker: honor -10; Hooks's crew leave the fight; Lorcan stops
  throwing fish.

## Optional and ambient lines
- **AUCTIONEER** (before the fight): "Halibut! Halibut! Who'll give me four for the halibut? Four from the gentleman in the— is that a *tie pin*?" **[slip: Recognition +5 if Cash raises a hand]**
- **LORCAN** (to Cash, afterwards): "You owe me a sturgeon." **CASH:** "What's a sturgeon cost?" **LORCAN:** *(looking at him)* "For you? Everything."
- **HAMISH** (stepping down from the crane): "Thirty-one years. First time anyone asked me to do it *on purpose*."
- **HOOKS** (at dawn, to the river): "Pier Seven's next, they said. *(spits)* Let 'em come rationalise it."
- **RUFUS** (back at camp, not on the job): "Got bitten by a crab tonight. Not even on the job. Just a crab that heard about the job."

## Cover / honor
| Event | Trust | Honor |
|---|---|---|
| Arm-wrestling: Pip cheats | | -2 |
| Grip Habit Check (rough) | +1 | |
| Hooks: a hundred / three hundred / threaten | 0 / 0 / 0 | 0 / +2 / -2 |
| Hob's savings (if lost) | +2 | |
| Gelatine: four / sink the rest / all | 0 / +5 / +2 | 0 / +5 / 0 |
| No-kill on the Diligence deck | | +5 |
| Sprat: home / Pip / messenger | 0 / +2 / 0 | +2 / 0 / 0 |

## Rewards
- **Four cases of blasting gelatine** (key item; Goldie's charge for `ch7_through_the_wall`).
- `gelatine_all`: Goldie has a surplus. One ambient change in `ch7_through_the_wall`: Goldie's
  line becomes "I've packed *extra*. For *confidence*." Optional. In the gang camp until the end of
  the chapter, the powder tent is flagged red twice.
- `gelatine_sunk`: the Big Lonesome stations are not demolished in any ending's epilogue (one line
  in `ep_second_thoughts`: Halfway Tank still stands, and the tank tender still makes coffee).
- **The Phase Two manifest** (evidence item; if `ledger_delivered`, Bligh adds it to her count list
  at roll call: "Count twenty-one: conspiracy to blow up a *station*. Adequate's station. I've *been*
  to Adequate. It'll do.").
- **Vosk's revolver** (unique weapon: a short-barrel Ironside-issue double-action in grey steel,
  "Iron Badge" pattern; historical basis for the gunplay team: an 1870s-80s short-barrel
  double-action, about 0.44 calibre). Upgradeable at the city gunsmith.

## Notes for builders
- **Gelatine cases:** physics props, 25 kg; carried cases slow the carrier 30%. Detonation chance
  per bullet hit: 33%; explosions knock flat, not kill, at the outer ring (knockdown 8 to 14 m), lethal
  inside 4 m. Friendly AI avoids firing toward cases within 6 m.
- **Ice cover:** 4 health states, shatters into slippery chips (player sprint penalty for 5 s).
- **Crane:** the pallet is a kinematic body on a fixed arc; collision knocks NPCs flat. Always
  telegraph with Hamish's bell.
- **Tram turntable:** same rig as the Palace turntable (shared code).
- Hooks's crew (if fighting) use melee only and are never killed by script; downed longshoremen get
  up after the fight.
