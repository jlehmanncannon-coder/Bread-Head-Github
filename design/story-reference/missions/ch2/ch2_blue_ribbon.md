# ch2_blue_ribbon: The Blue Ribbon

| Field | Value |
|---|---|
| Chapter | 2, mission 3 of 15 (new; slots after `ch2_humble_pie`) |
| Giver | Lettie Crane |
| Start | Applejack Orchard camp, morning; ride to the Humble Pie Harvest Fair, shooting meadow behind the Grange Hall |
| Prerequisites | `ch2_humble_pie` |
| Unlocks | `ch2_the_stud_book` (together with `ch2_humble_pie`). Gunsmith voucher opens the Humble Pie gunsmith's upgrade shelf. |
| Teaches / showcases | gunfight skills under rules: snap-shooting thrown targets, leading a moving target at range (bullet drop), mounted shooting at a canter, FOCUS precision; betting; social |
| Length | 15 to 20 minutes |
| Reason to exist | A pure gunplay showcase with stakes the player feels (Lettie's hat band), a Cover hazard from Cash's childhood who is also the best shot in the valley, and Cash's first doomed attempt to make Step Four unnecessary. |
| Best laugh | Hector Spry, across the meadow: "DUMPLING? Is that DUMPLING?" |

---

## Opening: the poster

**[Applejack Orchard, morning. Mist in the rows. LETTIE has nailed a handbill to the cider press. It reads:
HUMBLE PIE HARVEST FAIR. MARKSMANSHIP OPEN. PRIZE: THE PENNYWHISTLE CUP, FIFTY DOLLARS, AND A VOUCHER
AT TALBOT'S GUNSMITHING. ENTRANCE TEN CENTS. NO TRICK SHOOTERS, NO SHOW PEOPLE, NO DOGS. BY ORDER.
Somebody has added in pencil: "PUGS EXCEPTED."]**

> **LETTIE:** Fifty dollars.
> **CASH:** Fifty dollars.
> **LETTIE:** And a cup. *(taps the hat band; the tally is still scratched in two columns)* And this gets settled where folks can see it. No more "there was wind." There'll be a judge.
> **CASH:** Judges can be wrong.
> **LETTIE:** Then I'll shoot the judge. Not *at* him. Near him.

**[THE CAPTAIN is drinking coffee by the press. She reads the handbill with her spyglass, from two
metres away, for effect.]**

> **CASH:** Captain. If we won fifty dollars, and then we won some more fifty dollarses—
> **CAPTAIN:** "Dollarses."
> **CASH:** —we might not need the Hall at all. Step Four could be. A fair.
> **CAPTAIN:** *(lowering the spyglass)* Step Four is forty thousand in silver, Cash.
> **CASH:** Eight hundred fairs.
> **CAPTAIN:** Then you'd best start winning. *(beat)* Bring back the cup. I'll keep sugar in it.

`[HABIT CHECK: refined (correct the arithmetic: "Eight hundred fairs exactly, Captain, at fifty dollars a fair.") / rough (let it go) | -2, witness chr_captain]`

**[PRATT appears with a notebook.]**

> **PRATT:** I shall run the book. Odds on Lettie, evens on Cash, and a long shot on any man in a hat with a feather. *Caveat emptor*. Let the buyer be a tor.
> **CASH:** *(through his teeth)* ...Be a tor.

---

## Objectives

### 1. Ride to the Harvest Fair
- Ride 2 km to Humble Pie with Lettie and Pratt. The fair is in full swing: bunting, a brass band of
  four, a prize-hog pen, Dee's pie still on show in the Grange window with a blue rosette.
- **Pratt (riding):** "I've laid six dollars on you, Cash, and four on Lettie. Whatever happens, I make
  two dollars. That's the beauty of not believing in anyone."
- Register at the judge's table with **FERRIS UPJOHN**, fair marshal: big moustache, a speaking trumpet
  he uses at conversational distance.

> **FERRIS:** *(through the trumpet, at a range of one metre)* NAME.
> **CASH:** Calloway.
> **FERRIS:** First name.
> **CASH:** Cash.
> **FERRIS:** *(writing)* "Cash Calloway." *(looks up, slowly, at the wanted poster nailed to the judge's table leg, which shows a noble-cheekboned man in a hat)* ...Any relation?
> **LETTIE:** Cousin. Bad side of the family.
> **FERRIS:** Ten cents. Humble Pie's an honest-naming town, sir. We believe a man is what he's called. *(stamps it)* Next.

### 2. Round one: the glass balls (revolver, snap shooting)
- **Rules (Ferris):** "A boy throws. You shoot. Glass is a point. Pieces of glass is still a point. Hitting
  the boy is disqualification and also a crime."
- Trap boy throws 10 amber glass balls on arcs from 8 to 14 m. Revolver only. Scoring per hit; bonus
  for hitting two in one throw. FOCUS is allowed (Ferris: "There's no rule against being calm.").
- **Gunplay note:** this round sells *snap*. Aim-down-sights must be instant; balls are on screen for
  0.9 to 1.4 s. The fun is in reloading between throws: the boy waits for no one. Tell the player:
  `Reload between throws. The boy is not patient.`
- After Cash's turn, Lettie shoots her ten. She hits ten. She hits the eleventh, which the boy threw by
  accident at a bird.

### 3. Hector Spry arrives
**[A gleaming chestnut hunter trots onto the meadow. Its rider: HECTOR BRAMWELL-SPRY, thirties, tweed,
a deerstalker cap, a shotgun-case of polished walnut carried by a groom. He is the reigning champion,
three years running, of everything in the valley.]**

> **FERRIS:** *(trumpet)* THE CHAMPION, MR. HECTOR BRAMWELL-SPRY OF SPRY PARK.
> **HECTOR:** *(waving)* Oh, stop. Stop. *(to the crowd)* Don't stop.

**[Hector dismounts, surveys the field, and his gaze stops on Cash. His face does something
wonderful.]**

> **HECTOR:** *(across the meadow, enormously)* DUMPLING?
> **CASH:** *(very still)*
> **HECTOR:** *(striding over)* Is that DUMPLING? Good God, it IS. We had the same fencing master! Fontcourt! He used to make us duel with celery when we'd been naughty! Dumpling Harrow—

**[Before he can finish, Cash draws and shoots the deerstalker off Hector's head. It spins away
into the prize-hog pen. The crowd applauds; they think it's part of the show.]**

> **FERRIS:** *(trumpet)* NO SHOW PEOPLE.
> **HECTOR:** *(delighted, picking hog off his hat)* Still got it. Still got the elbow.
> **PRATT:** *(arriving, pencil raised)* Who is "Dumpling"?

```choice
id: ch2_blue_ribbon.dumpling
prompt: "PRATT: Who is 'Dumpling'?"
witnesses: [chr_pratt, chr_lettie]
timer_s: 7
default: b
options:
  - key: a
    label: "He calls everyone Dumpling."
    tag: blame
    line: "CASH: He's a rich drunk. Calls every man in the Territory Dumpling."
    reply:
      - "HECTOR: (to Pratt, beaming, extending a hand) Hello, Dumpling."
      - "PRATT: (shaking it, slowly) ...Charmed."
      - "HECTOR: (to Lettie) And Dumpling! Delightful."
      - "LETTIE: Call me Dumpling again and you'll be shooting with your feet."
    effects: {cover: 5, flags_set: [hector_calls_all_dumpling]}
  - key: b
    label: "Ask about his gun."
    tag: deflect
    line: "CASH: That a twelve-bore in the walnut case?"
    reply:
      - "HECTOR: (instantly distracted, flipping the case open like a jeweller) Ten! Ten-bore! Look at the engraving, look at the little pheasants, they've each got a NAME—"
      - "PRATT: (writing) 'Dumpling. Unresolved.'"
    effects: {}
  - key: c
    label: "I grew up near here."
    tag: half_truth
    line: "CASH: Grew up near here. Worked a big house. Took fencing lessons by standing behind the hedge."
    reply:
      - "PRATT: (moved) Behind a hedge. Learning swordplay from the shadows. That's beautiful, Cash. That's a dime novel."
      - "HECTOR: (frowning) There wasn't a hedge. You were in the front row, you had a little white—"
      - "CASH: Behind. The. Hedge."
      - "HECTOR: (slowly, as a gentleman does when he suddenly smells a secret) ...It was a very big hedge."
    effects: {cover: 5, flags_set: [hector_in_on_it]}
```

- If `hector_in_on_it`: Hector winks at Cash for the rest of the mission, badly, with his whole face.
  If not: Hector keeps nearly saying "Harrow—" and changing it to "harrowing", which he uses about
  everything ("Harrowing weather!" "A harrowing pie!").

### 4. Round two: the Running Deer (rifle, leading at range)
- A painted sheet-iron deer runs on a 40 m rail track, pulled by a mule on a rope. Shooters fire from
  the 100 m, 150 m and 200 m pegs. Two passes per peg.
- **Gunplay note:** this is the first mission that makes the player *lead* a target and *hold over* for
  drop. The hit plate on the deer rings with a different pitch at the heart than at the haunch (heart 3
  points, body 1). At 200 m the mule gets bored and slows down on the second pass; reward players who
  notice.
- **Lettie (between pegs):** "Lead him. A foot. Two at the far peg. Don't watch the deer, watch where the
  deer's going to be. Same as people."
- **Hector** shoots a heart at 200 m and turns to the crowd for applause before the bell rings.
- **Ferris barks:** "HEART." / "HAUNCH." / "MULE." (*If the player hits the mule's rope, the deer stops dead
  and the mule wanders off to the pie tent. Ferris: "THAT'S A RE-SHOOT. AND A MULE, SOMEBODY.")* /
  "THE GENTLEMAN HAS STRUCK THE PIE TENT. THERE IS A PENALTY FOR PIE."

### 5. Round three: the orchard course (mounted)
- Mount Biscuit. A 600 m lane through the fair's apple rows with 12 pumpkins on posts at varying
  heights and distances, both sides. Revolver or rifle. Time and hits both count.
- **Gunplay/horse note:** fire on the canter for stability; at the gallop, spread widens (horse agent and
  gunplay agent share these numbers). Prompt on first approach: `Slow to a canter to steady your aim,
  or use FOCUS.`
- **The Biscuit problem.** Biscuit is muddied (if `biscuit_muddied`) or not. Either way, when she breaks into
  the gallop the crowd gasps; even muddy, she moves like money.
  - **Hector:** "Good heavens, that mare. That's an Akhal-Teke. That's an *Imperial*—"
  - **Lettie** (if near): "Imperial *what*?"
  - **Hector:** "...Imperial... gallop. Harrowing gallop. What a mare. Where'd you get her, Dumpling?"
- Lettie rides the course on her own pony and clips eleven of twelve pumpkins. She glares at the
  twelfth for a long time.

### 6. The cup, and Lady Pennywhistle
**[Between rounds, a carriage arrives with LADY EUPHEMIA PENNYWHISTLE, H.T. board member, sponsor of the
cup, and all eleven of her pugs. She descends in a cloud of dogs. Ferris lowers the trumpet out of
respect.]**

> **LADY PENNYWHISTLE:** Mr. Upjohn. I've come to give the cup. Who's winning? Lancelot wants to know.
> **FERRIS:** *(normal voice, for once)* Mr. Spry, your ladyship. Then a lady. Then a Calloway.

**[LANCELOT, the oldest pug, waddles across the meadow, ignoring Hector, ignoring Lettie, and sits
on Cash's boot. He sighs like a dog who has come home after a war.]**

> **LADY PENNYWHISTLE:** Lancelot. Lancelot never sits on anyone. Lancelot sat on a bishop once and the bishop had to be *moved*. *(peering at Cash with no recognition at all)* You must smell of something he remembers.
> **CASH:** Pie.
> **LADY PENNYWHISTLE:** That'll be it. He's a great lover of pie. *(to the pug)* Come, Lancelot. *(Lancelot does not come.)*

- Lancelot follows Cash for the rest of the mission. He cannot be shaken off. Pratt watches this with
  scholarly interest: "*Canis familiaris*. The dog knows you, Cash." (Tiny slip if the player picks the
  pug up and carries him correctly, supporting the hind legs, which is how you hold a valuable pug:
  `[HABIT CHECK: refined (scoop him properly, one hand under the chest, one under the hindquarters) / rough (let him sit) | -2, witness chr_pratt]`.)

### 7. The shoot-off: the card
- Three finalists: Hector, Lettie, Cash. **The card:** a playing card (the jack of diamonds) set
  edge-on to the shooter at 15 m. To score, split it. Each shooter gets one shot per round; anyone who
  misses is out.
- Round one: all three split their cards. Hector bows. Lettie doesn't.
- Round two: Hector misses by the width of a whisker ("That was the *dog*. Someone's dog barked.").
  Hector is out. He takes it beautifully and starts handing out his card to strangers.
- Round three: Lettie and Cash. Lettie shoots first. She splits it. The halves flutter to the grass.
  She turns and looks at Cash, and the look says: *don't you dare*.

> **LETTIE:** *(low)* If you miss on purpose I'll know. I'll see the dust. I'll see the dust and I'll never shoot with you again.
> **CASH:** I don't miss on purpose.
> **LETTIE:** *(turning away)* You don't do a lot of things on purpose. That's the trouble with you.

**[FOCUS is available. When the player enters FOCUS, the world drains to amber and FONTCOURT's voice
arrives, close.]**

> **FONTCOURT:** *(voice only)* Again the card, young master. You and the Spry boy did this for a whole winter. He always flinched. You never did. That is not a virtue. That is merely upbringing.

```choice
id: ch2_blue_ribbon.the_card
prompt: "(The jack of diamonds, edge-on. Lettie is watching for dust.)"
witnesses: [chr_lettie, chr_pratt]
options:
  - key: a
    label: "Split it. Win."
    tag: rough
    line: "(CASH breathes out and fires. The card splits clean. The crowd roars. Lettie closes her eyes for one second, then opens them and nods.)"
    reply:
      - "FERRIS: (trumpet) SUDDEN DEATH. ROUND FOUR."
      - "LETTIE: (already loading) Good. Good. That's the way I want it."
    effects: {cover: 2, loyalty: {chr_lettie: 1}}
    goto: round_four
  - key: b
    label: "Miss. Just slightly."
    tag: kind
    line: "(CASH fires a hair wide. The card trembles and stays whole. A puff of dust rises from the bank behind it.)"
    reply:
      - "FERRIS: (trumpet) THE LADY WINS."
      - "LETTIE: (staring at the dust; very quiet) I saw that."
      - "CASH: Wind."
      - "LETTIE: (walking off to collect the cup without looking at him) There's no wind, Cash."
    effects: {honor: 2, loyalty: {chr_lettie: -2}, flags_set: [blue_ribbon_lettie_won, lettie_saw_dust]}
  - key: c
    label: "Do Fontcourt's trick."
    tag: refined
    line: "(CASH turns sideways like a fencer, left hand in the small of his back, and fires with the elegance of a minuet. The card splits. Then, by sheer style, the two halves fall in the shape of a V.)"
    reply:
      - "HECTOR: (from the crowd, overjoyed) THE SALUTE! The Fontcourt salute! Dumpling, you SHOWOFF!"
      - "PRATT: (pencil frozen) Cash. Why are you standing like a ballet."
      - "CASH: Cramp."
      - "LETTIE: (staring at his left hand, still at the small of his back) You've got a cramp in your whole posture."
    effects: {cover: -5, flags_set: [fontcourt_salute_seen]}
    goto: round_four
```

#### Round four (label `round_four`, sudden death)
- The card moves to 20 m. Lettie fires first and splits it. Cash's shot is the player's to make, with
  normal rules (no scripted outcome). FOCUS meter is not refilled between rounds; players who burned
  it on the salute have to do this one plain.
  - **If Cash splits it:** rounds continue at +5 m each until someone misses (maximum 40 m, where Ferris
    rules a tie: "NOBODY CAN SEE IT ANY MORE. IT'S A TIE. IT'S A HARROWING TIE." — Hector taught him the word).
  - **If Cash misses:** Lettie wins.
  - A tie gives the cup to both. Lettie: "Split the fifty. Not the cup. I'm keeping the cup on Tuesdays."

### 8. The presentation
**[Lady Pennywhistle presents the Pennywhistle Cup: a silver loving cup with two handles and a pug
engraved on it. Whoever won holds it up.]**

- **If Lettie won (alone):** She holds the cup over her head and the crowd cheers and she does not
  know what to do with her face. Ferris gives her the fifty in a paper envelope. She stares at the
  envelope, then hands it to Cash for a second while she adjusts her hat, then snatches it back.
- **If Cash won or tied:** Lady Pennywhistle hands him the cup.

> **LADY PENNYWHISTLE:** Congratulations, Mr...?
> **FERRIS:** Calloway, your ladyship. Cousin of the wanted one.
> **LADY PENNYWHISTLE:** How nice for him. *(she presents the cup with both hands)*

`[HABIT CHECK: refined (accept it with a small bow, both hands, and a murmured "Your ladyship is too kind") / rough (grab it by one handle and hold it up like a dead goose) | -5, witnesses chr_lettie, chr_pratt]`

> **LADY PENNYWHISTLE:** *(if refined)* What lovely manners. Lancelot, look, lovely manners. You'd make a fine board member, young man. You'd sleep beautifully through the dividends.
> **LADY PENNYWHISTLE:** *(if rough)* Oh, he's holding it like a goose. Lancelot, he's a goose man. How *rustic*.

### 9. Ride home
- Pratt settles the book. If Lettie won he made two dollars. If Cash won he made two dollars. If it
  was a tie he made two dollars. ("I don't understand it either. It's a gift.")
- Hector rides alongside as they leave the fair.

> **HECTOR:** *(to Cash, quietly, for once)* I won't say. Whatever it is. *(beat)* Fontcourt always said you'd be the one to run. He said I'd be the one who stayed. *(he looks back at Spry Park, a big house on a small hill)* He was right about both of us. Rotten old Frenchman.
> **CASH:** He was.
> **HECTOR:** *(loudly again, wheeling his horse away)* HARROWING DAY. GOODBYE, DUMPLING. GOODBYE, ALL DUMPLINGS.

- **Back at camp:** the Captain takes the cup (whoever won), pours sugar into it and sets it by the
  stew. "Step Four point one. Eight hundred more of these."
- **Lettie, at the fire, carving the hat band** (variants):
  - Lettie won: "One." *(She carves it.)* "I'd rather have earned it." Then, if `lettie_saw_dust`: "Don't do that
    again. You do that, it means you think I can't. I can."
  - Cash won: "One to you. Watch your back. I'm coming."
  - Tie: she carves a mark in *the middle* of the band, between the columns. "That's ours."

**Mission complete.**

---

## Fail conditions
| Trigger | Result |
|---|---|
| Player shoots the trap boy, Ferris, a pug, or any fairgoer | Immediate fail: "Humble Pie has disqualified you. Permanently. And morally." Restart at the round. (Systemic: shooting near the crowd raises wanted level as normal.) |
| Player draws on Hector after the hat | Lettie: "He's an idiot. You don't shoot idiots. There's too many." Fail if the player fires. |
| Player leaves the fair before round three | Forfeit. Ferris: "THE COUSIN HAS LEFT." Mission paused; return to resume. |

## Optional and ambient lines
- **FERRIS** (trumpet, at random): "WOULD THE OWNER OF A LOST HOG PLEASE COME AND GET HIM. HE IS SAD." / "THE BRASS BAND WILL NOW PLAY. IT IS NOT GOOD."
- **FAIRGOER** (near the hog pen): "That's the Pennywhistle pug sat on that cowboy. My word. That pug's sat on nobody since the bishop."
- **HECTOR** (if spoken to between rounds): "Do you remember the celery duels? I still have a scar. Well. A mark. Well, I remember where it went."
- **HECTOR:** "I'm the champion of everything here, you know. It's a small valley. I am a very big fish. I'd like to be a medium fish somewhere else. I never go."
- **PRATT** (betting barks): "Odds lengthening on the gentleman in the deerstalker. The deerstalker is in the hog pen."
- **LANCELOT** (following Cash): *(snorts contentedly at every stop)*
- **LETTIE** (if the player wins round one): "Don't smile. It's round one. Smiling at round one's how you lose round two."

## Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Correct the Captain's arithmetic (Habit Check refined) | -2 | |
| Dumpling: blame / deflect / half-truth | +5 / 0 / +5 | |
| Carry Lancelot correctly (Habit Check refined) | -2 | |
| The card: split / miss on purpose / Fontcourt salute | +2 / 0 / -5 | 0 / +2 / 0 |
| Cup accepted with a bow (Habit Check refined) | -5 | |

## Rewards
- $50 (Cash's share if he won; Lettie's if she won, and Virgil deducts "camp" from it either way).
- **The Pennywhistle Cup** (camp decoration; the Captain keeps sugar in it). If the player sells it at
  a fence: $90, and Lady Pennywhistle's carriage stops by the camp road the next week with a polite
  enquiry about her cup. (Cover item: no.)
- **Talbot's Gunsmithing voucher** (Humble Pie): a free fitting of one sight upgrade (aperture rear
  sight for rifles, or a raised blade front sight for revolvers; gunplay agent supplies item ids). Opens
  the Humble Pie gunsmith's Chapter 2 upgrade shelf.
- Lettie's hat-band score updated (+1 to the winner of the card; a tie carves a centre mark, which the
  `ch6_rain_check` writer may want).
- Lancelot follows Cash to the edge of town and is retrieved by a footman.

## Notes for builders
- Ferris speaks through a speaking trumpet at all times; give his VO a tin filter except in his one
  quiet line to Lady Pennywhistle.
- The card shoot is the moment to make FOCUS feel like the fencing room: amber wash, a single held note,
  Fontcourt's voice close-miked.
- `hector_in_on_it` lets later writers bring Hector back as a friendly old-money contact (he is a
  standing invitation for a side chain: "Hector wants to be a medium fish").
- `fontcourt_salute_seen` can unlock a Pratt camp bark: "Cash. Do the ballet one again."
- Humble Pie gunsmith "Talbot's" is a shop name only in this script; the shopkeeper is unnamed and
  left for the world/side writers.
