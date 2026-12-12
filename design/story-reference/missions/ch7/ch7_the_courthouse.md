# ch7_the_courthouse: In Absentia

| Field | Value |
|---|---|
| Chapter | 7, mission 6 of 10 in plot.md order (renumber if new Chapter 7 missions are inserted before it) |
| Giver | Marshal Bligh if `virgil_fate == 'to_bligh'` (she has switched sides); otherwise Winnie Harrowgate |
| Start | The gang's flatboat at the Grand Terminus canal docks, dawn of Convention closing day; job at the Territory Courthouse, Courthouse Square |
| Prerequisites | `ch7_terminus_by_night` |
| Unlocks | `ch7_union_terminal` |
| Gang on the job | Cash, Hen (route), Scholar Pratt (paperwork), Corny (agency knowledge), Goldie (outside, "one small stick") |
| Teaches / showcases | city **stealth** (Records Hall: shelving lanes, a dumbwaiter, an archivist who files anything he finds), a **courtroom gunfight** (destructible pews, jury box, a judge who will not leave the bench), the last chance to set `ledger_delivered` |
| Length | 20 to 30 minutes |
| Reason to exist | Thaddeus's Article XII lever made physical: if the verdict is read before the closing gavel, Cash can never sit. It also lets Cash say "Present" for the first time, in the wrong room, as a rehearsal for the right one. |
| Best laugh | Judge Stroud, gavelling at bullets: "Order! Order! I'll have order or I'll have lunch." |

## Locations
- **Territory Courthouse:** granite, a green copper dome, eleven steps up from Courthouse Square. Over the
  door a statue of Justice holding scales; the scales were "donated" in 1889 and carry the H.T. crest.
- **The Records Hall (basement):** 400 m of shelving lanes under gas lamps, a coal chute from the alley,
  a brass dumbwaiter that runs up to the clerk's alcove behind the courtroom, and the desk of the
  archivist, **Mr. Jerome Fenn**.
- **Courtroom One:** oak, two storeys, a gallery on three sides, a jury box, the bench raised 1.5 m, a
  stenographer's table under it, double doors at the back. Twelve jurors, all H.T. conductors in uniform.

## Day timeline (shared by the last five Chapter 7 missions)
| Time | Event |
|---|---|
| 7:00 AM | Thaddeus's counsel files *The Territory v. C. Calloway, otherwise C. P. Harrowgate IV* |
| 10:00 AM | Trial in absentia opens; verdict scheduled for 11:30 ("before lunch") |
| 3:50 PM | `ch7_union_terminal` |
| 5:20 PM | `ch7_through_the_wall` |
| 5:56 PM | Cash steps off the engine (`ch7_roll_call`) |
| 6:00 PM | Closing gavel |

---

## Briefing (cutscene)

**[Dawn. The flatboat. Fog on the canal. The gang asleep on deck in a heap of coats, except Corny, who
is awake and pretending to be asleep. The GIVER climbs aboard holding a newspaper.]**

**Variant A: `virgil_fate == 'to_bligh'`**

> **BLIGH:** *(slapping the* Clarion *on the map crate)* Calloway. Get up. You're on trial.
> **CASH:** *(not opening his eyes)* What for?
> **BLIGH:** All of it. Sixty-one counts. Some of them are mine. I'm not proud of it. I'm a little proud of it.
> **CASH:** You said you'd switched sides.
> **BLIGH:** I have. I'm on the side of the law. The law says you get tried with you in the room. Thaddeus's lawyer found a statute from 1861 that says you don't, if you're "wilfully absent from the Territory's convenience".
> **PRATT:** *(sitting up, delighted)* Absentia. *In absentia.* It's Latin for "behind your back".
> **CASH:** It's Latin for "in absence".
> **PRATT:** That's what I said, with feeling.
> **BLIGH:** The verdict's at eleven-thirty. If it's read, Article Twelve does the rest. I can walk you in the front door. Ironside's on the front door. So I won't.

**Variant B: otherwise**

> **WINNIE:** *(climbing aboard in a riding habit, ink on two fingers, the* Clarion *under her arm)* Cornelius. Wake up. Father's had you tried.
> **CASH:** Tried what?
> **WINNIE:** Tried *in absentia*. He filed at seven. He's been up since four. He hums when he's efficient; the whole townhouse heard it.
> **PRATT:** *(sitting up)* Absentia. It's Latin for "behind your back".
> **CASH:** It's Latin for "in absence".
> **PRATT:** Same thing, said kinder.
> **WINNIE:** The verdict's set for half past eleven. Judge Stroud's presiding. He wrote Article Twelve. He's so excited he brought a cake.
> **CASH:** Then I'll go and be absent somewhere else.
> **WINNIE:** If the verdict's read, you can never sit. Not today, not ever. Father gets it all by noon and has lunch. You don't have to want the Chair. But you have to be allowed to refuse it. *(beat)* That's not my line. That's Mr. Wren's. He gave it to me on a card.

**[Both variants continue.]**

> **HEN:** *(already awake, already dressed, looking at the courthouse dome across the water)* Coal chute. Alley side. Delivery at nine. Delivery man is late. He's always late. He has a sweetheart on Dray Street.
> **CASH:** How do you know that?
> **HEN:** His horse knows the way to Dray Street better than to the courthouse.
> **GOLDIE:** *(popping up from under a tarpaulin)* Do we need a door? I have doors. *(holds up a stick)* This is a door.
> **CASH:** One small stick. Outside. Only if I whistle.
> **GOLDIE:** What do you whistle?
> **CASH:** *(a pause)* You'll know it.
> **CORNY:** *(eyes shut)* He'll whistle the Quadrille, Goldie. He always does when he's nervous. *(opens one eye)* I'm sorry, sir. Two years of reports. It's a habit.

---

## Objectives

### 1. Get into the Records Hall
- Ride or walk to Courthouse Square (the gang leaves the flatboat in pairs; Ironside grey coats on
  the courthouse steps, two Plunkett agents reading newspapers on a bench with the eyes cut out).
- Hen leads Cash, Pratt and Corny to the alley. The coal cart arrives at 9:04 (late). Prompt: `Wait for
  the coal to go in, then follow it down.` The chute is a slide into a coal heap.
  > **PRATT:** *(emerging black from head to foot)* Per ardua ad astra.
  > **CASH:** We went *down*.
  > **PRATT:** Per ardua ad basement.

### 2. Find the case file (stealth)
- The Records Hall is a stealth maze. Threats: **two Ironside "bailiffs"** with lanterns on a loop,
  and **Mr. Jerome Fenn**, the archivist, 81, who walks the lanes with a rubber stamp. Fenn does not raise
  alarms. He *files*. If he finds Cash, he stamps his forehead RECEIVED and shelves him in a wire cage
  marked PENDING (soft fail: a 30 s lockpick minigame to get out; bailiffs pass the cage and don't look).
- **Fenn barks** (as he walks):
  - "Everything in its place. And a place for everything. Except the Harrowgate file. It's gone upstairs. They never bring them *back*."
  - "Somebody's breathing in Probate. Probate doesn't breathe."
  - *(stamping a rat)* "Received."
  - *(finding Pratt, if Pratt is spotted on his escort route)* "You're a forgery. I can tell by the paper. Received."
- **Ironside bailiff barks:**
  - "Why'd they put us down here? The fight's upstairs." / "The fight's wherever the kid is. Keep looking."
  - "Coldwell says if he shows, the trial ends one way or the other."
  - "I hate libraries. Too quiet to hear yourself think, too loud to hear anybody coming."
- Cash's goal: the **docket shelf** at the end of Lane 40, where the clerk's copy of the case sits waiting
  for the dumbwaiter. He finds the file. Inside, the exhibits:
  - **Exhibit A:** the $500 wanted poster with the noble cheekbones (`joke_poster_02`).
  - **Exhibit B:** a pressed cucumber slice, labelled "recovered from the Courtesy; believed to be a sandwich".
  - **Exhibit C:** the luggage tag, CALLOWAY, from the 1888 coach robbery. Somebody has been very thorough.

  > **CASH:** *(holding the luggage tag; quietly)* They found the tag.
  > **CORNY:** The agency found it, sir. In ninety-one. We gave it to the Board. I'm sorry. It was before I liked you.

- **The misfiled folder.** On the way out of Lane 40, Cash passes a folder shelved under H that belongs
  under C.
  [HABIT CHECK: refile it correctly / walk past | refined: Fenn's next lap is 10 s faster and he says "Somebody's put something *right*" and comes looking; rough: no effect]
  > **HEN:** *(if refined, watching him do it)* Five years and you still can't walk past a crooked picture.
  > **CASH:** It was under H.
  > **HEN:** So were you.

- Pratt, at the docket shelf, takes out pen and ink.

```choice
id: ch7_the_courthouse.the_file
prompt: "PRATT: Give me four minutes and this file says you're a Methodist missionary from Ohio."
witnesses: [chr_pratt, chr_hen, chr_corny]
options:
  - key: a
    label: "Let Pratt forge it."
    tag: rough
    line: "CASH: Make me a Baptist. They're harder to convict."
    reply:
      - "PRATT: (scribbling, tongue out) 'The defendant, Reverend Cash Calloway, of the... Church... of the Latter... Steps.'"
      - "HEN: The Captain will love that."
      - "PRATT: (blowing on the ink) Ecce homo. Behold the man. A man of God, briefly."
    effects: {honor: -2, loyalty: {chr_pratt: 1}, flags_set: [courthouse_file_forged]}
  - key: b
    label: "Put it back. Go upstairs."
    tag: kind
    line: "CASH: Leave it, Pratt. If they're going to try me, I'll be tried for what I did. I'll just be there for it."
    reply:
      - "PRATT: (lowering the pen, a little moved, a little robbed) You're going to walk in. Into the room. On purpose."
      - "CASH: The statute says absentia. Let's ruin it for them."
      - "PRATT: (putting the pen away) Then I insist on a seat in the gallery. I've never seen a lawyer lose to a vocabulary word."
    effects: {honor: 5, trust: 2, flags_set: [courthouse_walk_in]}
  - key: c
    label: "Take Exhibit C."
    line: "(CASH takes the luggage tag out of the file and puts it in his breast pocket.)"
    reply:
      - "CORNY: Sir, that's evidence."
      - "CASH: It's my name, Corny. The only one I picked. They can try me without it."
      - "HEN: (nodding once) Good. Now upstairs."
    effects: {flags_set: [kept_luggage_tag]}
```
- In all three, the dumbwaiter is the way up. `courthouse_file_forged`: the clerk reads the
  "Reverend" line aloud in Objective 3 before Stroud sees the ink is wet. `kept_luggage_tag`: the tag is an
  inventory item and Cash produces it at roll call (see `ch7_roll_call`).

### 3. The courtroom
- The dumbwaiter takes one person. Cash goes up; Hen, Pratt and Corny take the staff stairs to the
  gallery. Cash comes out in the clerk's alcove behind the bench, sees the room through a grille.

**[CUTSCENE. Courtroom One. Full gallery: reporters, two Board members' wives, bookmakers, curious
delegates. JUDGE ELLERY STROUD on the bench, a slice of cake beside his gavel. Prosecuting counsel MR.
MONTAGUE PELLINGHAM-CREWE, tall and greyhound-thin, addresses the jury: twelve H.T. CONDUCTORS in full
uniform, caps on knees. Their foreman, MR. ZEBULON LOMAX, holds a ticket punch. MISS PERPETUA QUILL, the
stenographer, types on a machine the size of a church organ. In the witness box: MARSHAL BLIGH with her
ledger, DEPUTY GAGE beside her holding the page. Ironside "bailiffs" at every door, led by SERGEANT LEM
BRACK. In the front row of the gallery, beautifully dressed, sits THADDEUS HARROWGATE, reading a
timetable.]**

> **PELLINGHAM-CREWE:** Gentlemen of the jury. The defendant is not here. And I ask you: what testimony could be more eloquent than *absence*? An innocent man would be here. He would be seated *there*. *(He points to an empty chair. On it is a card: RESERVED: C. P. H. IV. In Mrs. Marchbanks's handwriting.)*
> **STROUD:** Very good. Very good. Marshal, the remaining counts, if you please. Briskly. It's twenty past eleven and I can smell the cake.
> **BLIGH:** *(reading, flat)* Count fifty-four: robbery of the Gilded Comet. Count fifty-five: robbery of a bank vault from underneath, which I didn't know you could do. Count fifty-six: walking into a Marshal's camp unarmed. Not a crime. Very stupid. *(beat)* I'd like that one struck, Your Honour. It was the bravest thing I ever saw a criminal do.
> **STROUD:** Struck. Nostalgically.
> **GAGE:** Count fifty-seven, Marshal?
> **BLIGH:** That's all I've got that he did, Judge. The rest are Ironside's. *(She looks hard at THADDEUS.)* I'd want to see those witnesses myself.
> **THADDEUS:** *(not looking up from the timetable, pleasantly)* They're very busy men.
> **STROUD:** Foreman! Has the jury reached a verdict?
> **LOMAX:** *(standing, solemnly holding up a ticket)* We have, Your Honour. *(He raises the punch.)* We find the defendant—

*(If `courthouse_file_forged`, before this, the CLERK reads from the file: "The defendant, Reverend Cash Calloway, of the Church of the Latter Steps." STROUD: "That's wet ink." PELLINGHAM-CREWE: "That's *wet* ink." Lomax lowers his punch to consult the other conductors. Same result, with ten seconds more to act.)*

- Prompt: `[STAND UP]`. Cash steps out of the alcove, around the bench, and into the well of the court.
  Every head turns. The punch stops a centimetre from the ticket.

> **CASH:** Present.

**[Silence. MISS QUILL types it. The keys are very loud.]**

> **QUILL:** *(reading back, neutral)* "Present."
> **STROUD:** *(a long, joyful pause)* Oh, that's *marvellous*. Counsel. A trial in absentia cannot proceed in the presence of the absent.
> **PELLINGHAM-CREWE:** Your Honour, he is *technically*—
> **STROUD:** He is technically *here*. I can see his *boots*. They're filthy. *(gavel)* The trial in absentia is void. Section nine. I wrote section nine.
> **THADDEUS:** *(closing the timetable; rising; buttoning his coat)* Then we'll try him in person, Ellery.
> **STROUD:** That would take a week, Thaddeus. There's a whole jury to un-punch.
> **THADDEUS:** *(walking toward the doors, not hurrying)* Then I'll leave you to it. Sergeant Brack knows what to do with the rest of the morning. *(at the door, to Cash, almost kindly)* You've caught the sun, Cornelius. Harrowgates don't. Do see someone about it. *(He goes.)*

- [HABIT CHECK: bow to the bench / don't | refined: Stroud beams ("Somebody *taught* this boy."); rough: Stroud notes "No bow. Noted." No other effect]

**[STROUD leans forward over the bench, eyes shining, gavel in one hand and cake fork in the other.]**

> **STROUD:** Mr. Harrowgate. I'm a reasonable man. I'll make you an offer. I'll dismiss the whole thing, sixty-one counts, today, now, if you swear before this court that you'll answer the roll at six and take the Chair. Swear it, and Article Twelve goes back in its drawer.

```choice
id: ch7_the_courthouse.stroud_offer
prompt: "STROUD: Swear before this court that you'll take the Chair, and I'll dismiss the whole thing."
witnesses: [chr_hen, chr_pratt, chr_corny]
timer_s: 10
default: b
options:
  - key: a
    label: "\"I swear.\""
    tag: refined
    line: "CASH: (raising his right hand without being asked, exactly as he was taught at nine) I, Cornelius Phineas Harrowgate the Fourth, do swear."
    reply:
      - "QUILL: (typing) '...do swear.' In triplicate, Your Honour?"
      - "STROUD: In triplicate! Dismissed! (gavel) Oh, I haven't had a morning like this since the Marchbanks probate."
      - "HEN: (from the gallery, quietly) You just sold the door, Cash."
      - "CASH: (lowering his hand, looking at it) I know."
    effects: {honor: 0, trust: -3, flags_set: [sworn_to_chair, case_dismissed]}
  - key: b
    label: "\"No.\""
    tag: rough
    line: "CASH: No, sir. I'll take my chances with the jury. They're railroad men. They know a late arrival when they see one."
    reply:
      - "LOMAX: (lowering the punch, man to man) We do, sir. We see a great many."
      - "STROUD: (deflating, then rallying) Then the matter stands adjourned until after the Convention, at which time it will be moot. Moot! The saddest word in law."
      - "PRATT: (from the gallery, to no one) Moot. Latin. For 'cow noise'."
      - "CASH: It's Old English."
      - "PRATT: Then the English got it from the cows."
    effects: {honor: 2, trust: 2, flags_set: [case_adjourned]}
  - key: c
    label: "Object. On charter law."
    tag: refined
    line: "CASH: Objection, Your Honour. Charter Article Nine, second clause: 'no proceeding shall impede the heir in his passage to the roll.' Any trial today is an impediment. You can't even hold this hearing."
    reply:
      - "STROUD: (a sharp intake of breath; the cake fork falls) Second clause. Second CLAUSE. Nobody reads the second clause."
      - "CASH: I read it when I was eleven. I was confined to my room."
      - "STROUD: (gavel, with tears in his eyes) Sustained! Sustained with JOY! This court adjourns to the Convention floor, where I shall be calling the roll, and where I will entertain no motion that impedes the heir's passage. I'll bring my gavel. I'll bring my good gavel."
      - "PELLINGHAM-CREWE: (sitting down very slowly) There's a second clause?"
    effects: {honor: 2, trust: 1, flags_set: [case_adjourned, stroud_thrilled]}
```
- `sworn_to_chair` is **binding**: in `ch7_roll_call`, silence at the roll no longer ends the game in The
  Walk-Out (see that script). `stroud_thrilled` makes Stroud rule Thaddeus's motion to adjourn out of order
  at once in `ch7_roll_call`.

### 4. Ironside opens fire (courtroom gunfight)
**[SERGEANT BRACK, at the back doors, looks at the gallery, at the judge, at Cash. He draws. The other
bailiffs draw.]**

> **BRACK:** Mr. Harrowgate says the trial ends one way or another. *(cocks)* This is another.
> **BLIGH:** *(standing up in the witness box, lever rifle out of nowhere)* Sergeant. You are in a courtroom of the Territory.
> **BRACK:** I'm in a building the H.T. paid for.
> **BLIGH:** *(to Gage, not taking her eyes off Brack)* Gage. New page.

- **Gunfight**, 3 waves (~14 Ironside). Cover: the jury box (oak, holds), the pews (splinter after 6
  hits), the stenographer's machine (indestructible; it's that big), the bench (Stroud's; see below).
  Hen, Pratt and Corny fight from the gallery (Corny with a Plunkett net pistol, non-lethal, and an
  apology per shot). Bligh and Gage fight from the witness box **in both giver variants**: whatever side
  she's on, Ironside is shooting in her courtroom.
- Wave 2 comes through the gallery doors; wave 3 rappels in through the dome's skylight (the set-piece
  moment: glass rain, the chandelier as a swing-down to the jury box).
- **Judge Stroud does not leave the bench.** He gavels at every shot. Shooting near him lowers honor
  (systemic civilian rule); protecting him is a bonus objective (+3 honor).
- **The jury evacuates** in railway order: Lomax blows a conductor's whistle and the twelve file out
  of the side door in two neat lines, calling "All change! All change, please!" They do not run. They
  have never run.
- **Barks: Stroud**
  - "Order! Order! I'll have order or I'll have lunch!"
  - "Counsel will refrain from ducking without leave of the court!"
  - *(a bullet takes off the top of his cake)* "That's contempt. That's *contempt*, sir."
  - "Sustained! I don't know what. Everything. Sustained!"
- **Barks: Miss Quill** (typing throughout, reading back in a flat voice)
  - "'Bang. Bang. Order. Bang.'"
  - "'The witness has shot the bailiff. The bailiff has objected. Loudly.'"
  - "Could the gentleman on the chandelier spell his name?"
- **Barks: Bligh**
  - "Ironside. Count one: discharging a firearm in a Territory court. Count two: doing it badly."
  - "Gage, put Brack down for everything. Put him down twice."
  - *(at Cash, between shots)* "Don't think this makes us friends, Calloway. This makes us *busy*."
- **Barks: Gage:** "Count four, Marshal? Or is it five? Who's counting them? Am I counting them?"
- **Barks: gang**
  - **HEN:** "Two on the left balcony. One reloading. One thinking about it."
  - **HEN:** "Skylight. Ropes. Five. Six. They brought a seventh rope for nobody."
  - **PRATT:** "Res ipsa loquitur! The thing speaks for itself! *(fires)* It says 'ow'!"
  - **PRATT:** "I am defending you, Cash! Legally! I've always wanted to say that in a court!"
  - **CORNY:** *(netting an Ironside man)* "I'm so sorry. This is a Plunkett net. You'll be quite comfortable. There's a mint in the corner."
  - **CORNY:** "Sir, I'm out of nets. I've got a cravat. I'll do what I can with the cravat."
- **Barks: Ironside**
  - "He's behind the jury box! Flush him!" / "It's *oak*! It don't flush!"
  - "Shoot the judge's— no, don't shoot the judge, Coldwell'll have our badges."
  - "Who's typing? Why's somebody *typing*?"
  - **BRACK:** "Plunkett sends invitations. We send men. *(a pew splinters next to him)* We send *more* men!"
- **Cash combat lines:** "Objection." / *(reloading behind the jury box)* "I'll take a recess." / *(to Stroud,
  ducking past the bench)* "Your Honour." / *(when wave 3 drops)* "Through the *roof*. In a *courthouse*."

### 5. The Ledger (last chance)
**[The last Ironside man goes down. Brack is on the floor in Corny's last net, with a mint. Smoke in the
dome. Stroud is calmly scraping glass off his cake. BLIGH comes down out of the witness box and stands
in front of Cash, rifle on her shoulder.]**

**If `ledger_delivered` is false and Cash still holds the Consolidation Ledger** (`has_item(consolidation_ledger)`):

> **BLIGH:** You've got it on you. I can see the corner. Thaddeus's ledger. My posse's money's in it. Every civic donation.
> **CASH:** You'd have to arrest a Harrowgate.
> **BLIGH:** I've been trying to arrest a Harrowgate for five years, son. I'd like to get one that deserves it.

```choice
id: ch7_the_courthouse.ledger
prompt: "BLIGH: Hand it over. Last time I'll ask. After today it's just paper."
condition: "!ledger_delivered && has_item(consolidation_ledger)"
witnesses: [chr_hen, chr_pratt, chr_corny]
options:
  - key: a
    label: "Give her the Ledger."
    tag: kind
    line: "(CASH takes the Ledger out of his coat and puts it in her hands.) CASH: Count one, Marshal."
    reply:
      - "BLIGH: (weighing it; then tucking it under her arm like a Bible) Gage. New ledger."
      - "GAGE: We've got two ledgers now, Marshal?"
      - "BLIGH: We've got one ledger and one confession. Bring the wagon round. I'll be at the Convention at six with a warrant and a very good seat."
    effects: {honor: 10, trust: 3, flags_set: [ledger_delivered], items_remove: [consolidation_ledger]}
  - key: b
    label: "Keep it."
    tag: rough
    line: "CASH: Not yet. My uncle's going to be in the room. I want to see his face when I've got it."
    reply:
      - "BLIGH: (a long look) That's leverage, Calloway. Leverage is what he uses."
      - "CASH: I know."
      - "BLIGH: (stepping aside) Then I'll see you at six. Under arrest, or with a warrant for him. Your choice. I hope it's both."
    effects: {honor: -2}
```
- Note for builders: the `items_remove` key is new; if the framework doesn't support it, remove the
  item in the mission's completion handler when `ledger_delivered` is set here.

**If `ledger_delivered` is already true** (the Ledger went to her in `ch6_bligh`):

> **BLIGH:** I read it again last night. Twice. Gage read it once and cried.
> **GAGE:** I didn't cry, Marshal. I had *ledger* in my eye.
> **BLIGH:** The warrant's signed. Thaddeus Harrowgate. I'll serve it at the Convention, in front of every railroad in the country. And when that's done, Calloway, you and me have sixty-one counts to talk about.

```choice
id: ch7_the_courthouse.after_six
prompt: "BLIGH: When it's done, you and me have sixty-one counts to talk about."
condition: "ledger_delivered"
witnesses: [chr_hen, chr_pratt, chr_corny]
options:
  - key: a
    label: "\"I'll come quietly.\""
    tag: kind
    line: "CASH: After six, Marshal, I'll come quietly. You have my word."
    reply:
      - "BLIGH: (studying him) You'd do it, too. That's the worst thing about you."
      - "BLIGH: Count fifty-six is struck. Count fifty-seven: keeping his word to a Marshal. Not a crime. Noting it."
    effects: {honor: 3, flags_set: [promised_bligh]}
  - key: b
    label: "\"Catch me first.\""
    tag: rough
    line: "CASH: You'll have to catch me first, Marshal. Then you'll have to catch Biscuit."
    reply:
      - "BLIGH: (the nearest she gets to a smile) I'm patient, Calloway. I'm the most patient woman in the Territory."
      - "CORNY: (from the gallery) Second most, Marshal. Respectfully. There's a Mrs. Plunkett."
    effects: {}
  - key: c
    label: "\"Bring Gage. He'll lose count.\""
    line: "CASH: Bring the deputy. By count thirty he'll have me down for a parking fine."
    reply:
      - "GAGE: (wounded) That was ONE time."
      - "BLIGH: It was three times, Gage."
    effects: {}
```

**If neither applies** (the Ledger was kept in `ch6_bligh` and later lost to scripted capture or sold):
Bligh says only "Then I'll see you at six, Calloway. One of you." Mission continues.

### 6. Get out
- Ironside reinforcements on Courthouse Square (a wagon of twelve, plus Coldwell's grey carriage parked at
  the far corner; Coldwell does not get out; a hand at the window raises two fingers and lowers them).
- Hen: "Front's full. Back's full. Basement's ours." The way out is back down through the Records Hall.
  Fenn is waiting at the bottom of the dumbwaiter shaft with his stamp.
  > **FENN:** You took a file upstairs. You'll bring it *back*.
  > **CASH:** *(handing him the file)* Yes, sir.
  > **FENN:** *(stamping it, then, after a long look, stamping Cash's hand)* Returned.
- The coal chute is now guarded. Cash whistles. It is the Harrowgate Quadrille. Outside, GOLDIE hears it
  and beams.
  > **GOLDIE:** *(O.S., muffled)* THAT'S THE ONE!
- **BOOM.** A neat round hole opens in the Records Hall's outer wall into the alley. Fenn looks at the
  hole, then at Cash, then takes out a form.
  > **FENN:** *(writing)* Wall. One. Received.
- Ride to the canal. Wanted level in Grand Terminus rises one star (Ironside reports "armed fugitive at
  the courthouse"; city constables join the search). Lose the search to complete.

**[CUTSCENE. The flatboat, noon. The gang. Pratt is telling it.]**

> **PRATT:** And he walked into the well of the court, gentlemen, and he said one word. One word, in Latin.
> **CASH:** It was English.
> **PRATT:** *Praesens.* It was Latin in *spirit*.
> **CAPTAIN:** *(arriving with a note in her hand, grim)* Well done. Now don't get comfortable. *(She holds up the note.)* Ironside wants a meeting. Union Terminal. Four o'clock. They want you. *(beat)* They wrote it on H.T. letterhead. They're not even hiding.

(Lead-in to `ch7_union_terminal`.)

---

## Fail conditions
| Trigger | Result |
|---|---|
| Lomax's punch lands (Cash fails to step out within 25 s of the prompt; 35 s with `courthouse_file_forged`) | Fail: "GUILTY. It's on the ticket. Article Twelve thanks you for your time." Restart at Objective 3. |
| Stroud is downed | Fail: "You shot the man who wrote the rule. Now nobody can read it." Restart at Objective 4. |
| Bligh is downed | Fail: "Count sixty-two. The Marshal's last." Restart at Objective 4. |
| Spotted by an Ironside bailiff in the Records Hall | Alarm; three bailiffs converge; Cash may fight (the courtroom then starts with one less wave of surprise: Brack is already drawn). Not a fail. |
| Cash downed | Standard; checkpoints at Objectives 2, 3, 4, 6. |

## Optional and ambient lines
- **Courthouse Square vendor:** "Commemorative heir! Get your commemorative heir! Two sizes: Present and Absent!" *(He sells little tin figures of Cash in a top hat. One of them is the potato from `joke_poster_01`.)*
- **Plunkett agent on the bench, newspaper with eye-holes:** "Good morning, Mr. Harrowgate. We are reading. We are not watching. *(beat)* You have soot on your left cheek. Your other left."
- **SOLOMON TATE**, bookmaker, in the gallery (before the shooting): "Nine to one he shows at the Convention. Eleven to one he shows here. Forty to one he says 'Present'. *(Cash says it.)* ...I need to sit down."
- **Lomax** (if the player talks to him after the jury evacuates, on the steps): "Eighteen years on the Big Lonesome Branch, sir. Never punched a man's ticket that wasn't his. Glad I didn't start today."
- **Pellingham-Crewe** (found hiding under counsel's table after the fight): "I'd like it noted that I was retained for a *paperwork* trial."
- **Quill** (reading back, if Cash approaches her machine): "'Present.' I've typed it eleven thousand times in roll calls. That's the first time it sounded like a decision."
- **Corny** (in the Records Hall, finding the agency's own file on Cash): "Oh, they've got my telegram in here. 'Confirmed stop advise patience stop.' I was so young."

## Trust / honor
(Cover is retired after Chapter 5; this table uses Trust.)
| Event | Trust | Honor |
|---|---|---|
| File: forge / walk in / take the tag | 0 / +2 / 0 | -2 / +5 / 0 |
| Stroud: swear / refuse / object | -3 / +2 / +1 | 0 / +2 / +2 |
| Ledger: give / keep | +3 / 0 | +10 / -2 |
| After six: come quietly / catch me / Gage | | +3 / 0 / 0 |
| Protect Stroud (no damage to the bench) | | +3 |
| Civilian downed in the gallery (systemic) | | per systems |

## Rewards
- $0. "You don't get paid for not being convicted," says Dee. "I've asked."
- **Stroud's Second-Best Gavel** (if `stroud_thrilled`; he sends it to the flatboat by messenger with a
  note: "*For the second clause.*"). A melee item: one knockdown, then it breaks.
- Collectibles: the **Court Transcript, page 214** (Miss Quill's typing of the gunfight: "*Bang. Bang.
  Order. Bang. Present.*"); **Exhibit B** (the pressed cucumber).
- Flags: `case_dismissed` or `case_adjourned`; `sworn_to_chair`; `stroud_thrilled`; `ledger_delivered`;
  `kept_luggage_tag`; `courthouse_file_forged` / `courthouse_walk_in`; `promised_bligh`.

## Notes for builders
- Condition expressions used: bare flags (`ledger_delivered`), `!flag`, `&&`, `has_item(id)`, and string
  comparisons (`virgil_fate == 'to_bligh'`). Flag `virgil_fate` is set in `ch6_settling_accounts` with
  values `spared`, `killed`, `to_bligh`.
- Post-reveal Habit Checks carry no Cover cost (Cover is retired). The delta field gives the scene
  variant or Trust effect instead.
- Fenn's "shelving" is a soft fail, not a mission fail. Cap it at two per run; the third time he says
  "You again. Received, *again*," and lets Cash go.
- The skylight wave is the set-piece moment: slow the frame rate of glass debris, not the player.
- The stenographer's machine is a full-cover object; bullets that hit it ring a bell.
