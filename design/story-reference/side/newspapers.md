# OFF THE RAILS: Newspapers

Owner: story (side content). Forty headlines with short articles from the Territory's papers, placed across the
chapters. They exist to do bible comedy rule 10: **if a line only tells the player a fact, give it to a
newspaper and make it a joke.** Every article below carries at least one piece of exposition (the charter
articles, the Consolidation, who funds whom, what happened in a mission) and at least one joke. They extend
`repo-canon/jokes.md` §3 (twenty headlines) without repeating any of them.

## How they appear in game
- **Where:** newsstands and newsboys in towns (buy for 5¢; the Clarion costs 10¢ "for the typeface"), loose
  sheets blowing across roads, looted mail cars, camp (the Captain reads the Clarion aloud at the map table;
  Pratt reads the society page; Pip reads the funnies he can't find because there aren't any), and the
  collectibles journal (systems: "Clippings").
- **When:** each entry has a window `from` (a mission id: available after it completes) and `until` (when it
  leaves newsstands; it stays in the journal). Ending-dependent entries carry the epilogue tags from
  `plot-additions/ep.md`.
- **Ids:** `news_<nn>`, stable. Collectible ids in the journal use the same id.
- **Cover:** reading a paper is free. A few entries are Cover hazards when *read aloud at camp* by a gang
  member (marked **Cover**); the camp scheduler plays them only with the matching `[tier]` and the delta
  fires once.
- **Bylines:** the Clarion's night editor is Cyrus Ledbetter (canon, `ch7_stop_press`); its honest reporter
  is Maude Penrose (canon, same mission). Other papers use house bylines ("Our Correspondent", "The Editor").

## The papers

| Paper | Where | Voice | Owner |
|---|---|---|---|
| *Terminus Clarion* | Grand Terminus; sold Territory-wide on every H.T. train | smug, H.T.-owned, set in Harrowgate Roman (the christening typeface); reports what the Acting Chairman would like to be true | Harrowgate Transcontinental |
| *Adequate Ledger* | Big Lonesome, weekly | mild; nothing is ever more than "fine" | a printer who is also the barber |
| *Humble Pie Almanack & Advertiser* | Buttermilk Valley, monthly | apologetic, agricultural, old money's best manners | the Grange |
| *Whisperpines Courier* | Splinter (canon print shop) | loud, sappy, union-friendly by accident | the loggers' benevolent fund |
| *The Pickaxe Assay* | Hollerhorn Mountains, weekly | suspicious, precise, reports everything to two decimal places | a retired assayer |
| *Last Resort Bulletin* | the Scorch | hopeful to the point of illness; one page | the spa's former publicity man |
| *The Waterline* | Crawdad Landing; chalked on a board by the church, copied out by hand for subscribers | bayou plain; prints the river height first, then the news | the postmistress |
| *The Tracklayers' Weekly* | Grand Terminus, Tracklayers' Row (canon, English and Chinese) | delighted by facts, on the side of the men with the hammers | the printers' cooperative |
| *The Penny Complaint* | Grand Terminus (canon) | a broadside of grievances | anonymous |
| *Second Thoughts Gazette* | Hickory Hollows (canon) | always revising | the town |

---

## Chapter 1 (Big Lonesome)

**news_01 · Terminus Clarion · from `ch1_rude_awakening` until `ch2_greener_pastures`**
**HARROWGATE HEIR "EXPECTED SHORTLY," SAYS EVERYONE EXPECTING HIM; BOOKMAKERS: 9 TO 1 HE ISN'T**
The Grand Continental Railway Convention & Exposition opens in Grand Terminus this autumn, and with it the
roll call at which, under Article IX of the Harrowgate charter, the late Chairman's son must answer "Present"
in person or see the Chair pass to the Acting Chairman in perpetuity. Mr. Thaddeus Harrowgate, Acting
Chairman, told the *Clarion* he "longs to embrace his nephew" and "has prepared a chair, and a contingency."
The odds on Exchange Street stand at 9 to 1 against the heir's appearance. Asked to comment, a bookmaker said
the price "reflects six years of evidence, and also a feeling."

**news_02 · Adequate Ledger · from `ch1_overdressed` until `ch1_wages_of_sin`**
**MAN FINED UNDER ORDINANCE 14; SHERIFF CALLS IT "A REMINDER WE HAVE ORDINANCES"**
A tall stranger in full evening dress was fined twenty-five cents on Main Street on Tuesday under Ordinance
14 (no evening dress before evening). He paid with money from cufflinks he had just sold at Haverty's, which
Mr. Haverty describes as "real, and making me feel things." Sheriff Fitch reminds residents the ordinances are
posted outside his office "all of them, in pencil, where they've changed." The stranger then collected a gold
horse from Crump's Livery and left town. The *Ledger* will not speculate. It was a quiet week otherwise.

**news_03 · Terminus Clarion · from `ch1_wages_of_sin` until `ch1_the_mail_must_go`**
**PAYMASTER'S COACH "INCONVENIENCED" AT COFFIN BEND; COMPANY CALLS WAGES "A LOSS TO SHAREHOLDERS"**
The Harrowgate Transcontinental paymaster's coach was halted on Tuesday by the outlaw band calling itself the
Grim Particulars. The *Clarion* is pleased to report that no shareholder was hurt. The coach carried wages for
the Big Lonesome track gangs, which the company describes as "an operating cost temporarily misplaced." A
spokesman for the Acting Chairman added that the track gangs "will be paid as soon as it is efficient to do so,
which we are reviewing." *(If `wages_delivered`, an added paragraph:)* Reports that the wages were later
delivered to the track camp in full, envelope by envelope, are "under investigation as to who is responsible
for this generosity."

**news_04 · Tracklayers' Weekly (Big Lonesome edition, sent west by rail) · from `ch1_wages_of_sin` (`wages_delivered`)**
**MILE 40 GETS PAID; NOBODY KNOWS BY WHOM; EVERYBODY KNOWS WHY**
Sixty-one men at the Mile 40 track camp received their full wages on Wednesday from riders who would not give
their names and asked only that each man sign for his envelope "so it's proper". One man asked if the company
had sent it. The riders laughed. *The Weekly* notes, for those keeping score, that this is the first time in
eleven months the Big Lonesome gangs have been paid on the day. *The Weekly* also notes that it is a Wednesday.

**news_05 · Adequate Ledger · from `ch1_cordially_invited` until `ch1_penny_ante`**
**BRASS BAND, LASSOS, CAKE AT THE REASONABLE; "NOT A WEDDING," CONFIRMS THE REASONABLE**
Patrons of the Reasonable Saloon on Friday enjoyed a brass band, a string quartet, a cake, and six ladies and
gentlemen in grey with lassos, who pursued a single patron down Main Street and back. The pursuers were
employees of the Plunkett National Detective Agency ("We Never Nap"), which the *Ledger* understands is
retained to deliver a missing gentleman to the Railway Convention, "washed and dressed". The agency left a
card apologising for the noise, paid for the cake, and returned a hat. The gentleman was not delivered. The
band had a permit. The *Ledger* has asked the agency what "We Never Nap" means in practice. They replied,
"Everything."

**news_06 · Terminus Clarion (Society) · from `ch1_trail_hands` until `ch2_humble_pie`**
**"WHERE IS CORNELIUS?" A CLARION GUIDE FOR THE CONCERNED READER**
With the Convention a season away, the *Clarion* offers readers this guide to the heir, last seen in 1887.
HEIGHT: tall. HAIR: Harrowgate. MANNER: refined. LIKES: dressage, the waltz, Latin. DISLIKES: board meetings
(one; he did not attend it). LAST KNOWN ADDRESS: Harrowgate Hall, Buttermilk Valley, 96 rooms. If you see a
gentleman answering this description, do not alarm him; contact the Plunkett National Detective Agency, which
will send a carriage, a valet and a cake. *(A reader's pencil note in the margin, on the copy found in Adequate's
stock office: "there's a fella like this on the drive. Can't rope.")*

**news_07 · Adequate Ledger · from `ch1_the_mail_must_go` until `ch2_greener_pastures`**
**MAIL TRAIN ROBBED AT HALFWAY TANK; TWO HUNDRED AND TWELVE LETTERS TO ONE MAN UNHARMED**
The Thursday mail and express was robbed at Halfway Tank by the Grim Particulars, who took gold and left the
post. The *Ledger* has learned that the mail car carried 212 letters addressed to "Master Cornelius, c/o Any
Post Office, The Territory," every one in the same hand. The Territory's postmasters have written jointly to
the sender asking her to choose a post office. She has replied, to each of them, by letter. Federal Marshal
Temperance Bligh, arriving by pursuit engine, read the gang fourteen counts from the platform and noted a
fifteenth ("insolence") on the way back.

---

## Chapter 2 (Buttermilk Valley)

**news_08 · Humble Pie Almanack & Advertiser · from `ch2_greener_pastures` until `ch2_harvest_ball`**
**BRIDGE OVER THE MILL RACE "LESS THERE THAN BEFORE"; GRANGE APOLOGISES TO THE CABBAGES**
*(If `dropped_bridge`:)* The covered bridge over the Buttermilk mill race was reduced on Monday to "two ends
with an opinion between them" by outlaws fleeing the Marshal's posse. A farmer's wagon of cabbages, stranded on
the far bank, went round by the ford and reached market a day late, "where," the *Almanack* is pleased to say,
"they were still cabbages." *(If `held_bridge`:)* The covered bridge over the mill race survived a gunfight on
Monday with "only some holes, which ventilate it." The *Almanack* regrets the noise.

**news_09 · Humble Pie Almanack & Advertiser · from `ch2_humble_pie` until `ch2_finishing_school`**
**BAKE-OFF WON BY A LADY FROM OUT OF TOWN; JUDGE CALLS LATTICE "THE BEST SINCE THE LATE CHAIRMAN'S CHRISTENING"**
The Harvest Fair bake-off was won by Mrs. D. Ruiz with an apple lattice, earning her a place in the kitchens of
Harrowgate Hall for the Harvest Ball. Mrs. Abernethy, housekeeper of the Hall and judge, said the pie "had no
nutmeg in it at all, which is how one knows a person was raised properly, or advised." A second entry, a very
large pie with boots, was disqualified "for being a man." *(Notes in game: the Ball is the Captain's Step Four.)*

**news_10 · Terminus Clarion · from `ch2_rent_day` until `ch2_orchard_fire` · Cover (read aloud by Virgil at `[FRAYING]` or lower, -2 when Cash winces)**
**SAVINGS & TRUST BRINGS QUARTER DAY FORWARD "FOR THE CONVENIENCE OF FARMERS"; FARMERS "DELIGHTED, OR WILL BE"**
The Harrowgate Savings & Trust has moved this quarter's rent and mortgage day forward three weeks across the
Buttermilk district, so that, a spokesman said, "farmers may enjoy the Harvest Ball unburdened by debt, having
paid it." Proceeds will fund the Ball, the Acting Chairman's gift to the valley. Notices of Acceleration were
nailed to forty-one doors on Monday, which the *Clarion* calls "a fine day for carpentry." Readers should not
confuse this with the Plan of Consolidation, which is a different thing that happens to the same farms later.

**news_11 · Humble Pie Almanack & Advertiser · from `ch2_harvest_ball` until `ch3_splinter`**
**HARVEST BALL "SPLENDID TILL THE SILVER LEFT"; MRS. HARROWGATE "NOT DISTRESSED IN THE LEAST"**
The Harrowgate Harvest Ball dazzled the valley as promised until the ten o'clock fireworks, during which the
family silver was removed by caterers. Losses include a vase (four hundred dollars), a champagne tower (eleven
hundred), and an ice swan ("a wedding gift, nine"), figures supplied, curiously, by one of the caterers on his
way out. Mrs. Honoria Harrowgate told the *Almanack* she was "not in the least distressed" and had "enjoyed the
waiter." Miss Winifred Harrowgate declined to comment and asked whether we had read her father's
correspondence, "because somebody should."

**news_12 · Terminus Clarion (Exchange) · from `ch2_harvest_ball` until `ch3_flume_ride`**
**HEIR "SEEN AT BALL," SAY THREE DOWAGERS; ODDS SHORTEN TO 7 TO 1, LENGTHEN AGAIN WHEN DOWAGERS ADMIT IT WAS DARK**
Exchange Street had a lively week. Reports that Master Cornelius Harrowgate was present at his family's Harvest
Ball, in the uniform of a waiter, drove the price on his appearance at roll call from 9 to 1 to 7 to 1 by
Thursday. By Friday the three dowagers had conferred and agreed the waiter was "too handsome to be a
Harrowgate and too competent to be a waiter," and the price returned to 9. The Acting Chairman, asked whether
his nephew might be working in catering, said "I sincerely hope not. It would be a felony."

**news_13 · Humble Pie Almanack & Advertiser · from `ch2_a_civic_donation` until `ch3_splinter`**
**ACTING CHAIRMAN MAKES "CIVIC DONATION" TO MARSHAL; MARSHAL ACCEPTS "WITHOUT ENTHUSIASM, IN WRITING"**
At a short ceremony at the H.T. office in Humble Pie, Mr. Thaddeus Harrowgate presented Federal Marshal
Temperance Bligh with a "civic donation" to fund her task force against the Grim Particulars. He also introduced
Superintendent Ezra Coldwell of Ironside Protective Services, "contracted to protect railroad property." Asked
what counts as property, Mr. Coldwell said "everything." Marshal Bligh signed the receipt, read it twice, and
told the *Almanack*: "Count one: taking money I don't like. Not a crime. Noting it." The *Almanack* thanks all
parties for their civic spirit and hopes nobody shoots anybody in Humble Pie, where we are not used to it.

**news_14 · Humble Pie Almanack & Advertiser · from `ch2_orchard_fire` (straight; the chapter's sad paper)**
**APPLEJACK ORCHARD BURNS**
The old Applejack cider orchard south of town burned on the night of the twentieth. Neighbours saw men in grey
coats on the lane and heard gunfire until morning. The orchard was planted in 1851 and had not been picked in
twelve years, except, lately, by someone. The surveyor's stakes for the Plan of Consolidation's valley spur were
found unburned at the edge of the rows, which the *Almanack* reports without comment. *(No joke. This entry is
one of the chapter's straight beats, bible 2.2.)*

---

## Chapter 3 (The Whisperpines)

**news_15 · Whisperpines Courier · from `ch3_company_town` until `ch3_the_walkout`**
**SCRIP STORE EMPTIED, CONTENTS "RETURNED TO THE PEOPLE WHO PAID FOR THEM THREE TIMES"**
The H.T. company store in Splinter was robbed on Saturday by the Grim Particulars, who handed out every sack of
flour, coil of rope and pair of boots on the sidewalk and nailed a receipt to the door. The *Courier* reminds
readers that Splinter wages are paid in Harrowgate scrip, a paper promise redeemable only at the company store
at the company's prices, which the company sets. One outlaw was overheard asking another what scrip was. "It's
a promise to pay you in more of itself," the other replied, "and you're learning economics." The *Courier*
could not have put it better and has not tried.

**news_16 · Whisperpines Courier · from `ch3_the_walkout` until `ch3_sawmill` (straight top half)**
**CAMP NINE WALKS OUT; "WE'LL CLIMB WHEN THERE'S ROPE"**
High-climber Anders Bergquist fell forty metres at Camp Nine on Monday when his climbing line parted. The
company stopped issuing new rope in June. Camp Nine has laid down its axes until it does. Superintendent
Blankenship has posted eviction notices and voided the strikers' scrip. *(below the fold:)* An Ironside detail
under Lieutenant Hask attempted to clear the camp Wednesday and was prevented by a log, a steam donkey, and three
strangers who attended the funeral. The camp cook, Mr. Flapjack, has issued a statement: "Tell her it's very
good and I hate her." We are not sure whom he means.

**news_17 · Terminus Clarion · from `ch3_flume_ride` until `ch3_gilded_comet`**
**PLUNKETT AGENCY HOLDS "RUSTIC WOODLAND" GATHERING ON SPLINTER FLUME; GUEST OF HONOUR LEAVES EARLY BY LOG**
Agent Mabel Tuttle of the Plunkett National Detective Agency hosted a gathering on the high flume above Splinter
on Tuesday, with lanterns, a string trio on a raft, and a banner reading WELCOME HOME MR. HARROWGATE. The guest
of honour departed down the flume on a log at an estimated sixty miles an hour, pursued by agents on their own
logs. Mrs. Tuttle said he showed "lovely form, knees soft." The banner was later found shot through the O in
HOME. The *Clarion* notes there are many Harrowgates. There is only one Chair.

**news_18 · Terminus Clarion (front page) · from `ch3_gilded_comet` until `ch4_pickaxe`**
**GILDED COMET ROBBED ON WIDOWMAKER TRESTLE; REAR CARS "RETURN UNACCOMPANIED"**
The Harrowgate Transcontinental's finest express, the Gilded Comet, was robbed in fog on the 611-metre
Widowmaker Trestle on Tuesday night. Outlaws diverted the train onto a logging spur, fought through the dining,
observation, library and parlour cars, and opened the strongroom safe. The rear cars, including a private car
belonging to a detective agency, were uncoupled on the trestle and rolled back into the fog "at walking pace,
with the string section still playing." The H.T. will not say what the strongroom carried. The *Clarion*
understands it was "papers of no importance, intended for registry at the Convention." A steward reports that a
gentleman in the parlour car turned a portrait to the wall mid-fight "very correctly, from the frame, not the
canvas."

**news_19 · Whisperpines Courier · from `ch3_night_shift` until `ch4_cold_comfort` · historical feature**
**THE WIDOWMAKER AT FOURTEEN: WHY THE BRIDGE HAS ITS NAME**
Thirty-one men died building the Widowmaker Trestle in 1878 and 1879. At the opening, Cornelius Harrowgate the
First, the Old Man of the Rails, read every name aloud, then paid each widow himself and had his sixteen-year-old
son cut the ribbon, crooked. The *Courier* prints this because the track-walker who has listened to the bridge
every night since asked us to, and because nobody at the company has said the names since. *(The 31 names follow
in the collectible. No joke. Straight.)*

**news_20 · Terminus Clarion (Exchange) · from `ch3_receipts` until `ch4_dividend_day`**
**HEIR "MAY HAVE PERISHED IN WHISPERPINES FOG," SPECULATES CLARION; ODDS DRIFT TO 11 TO 1**
Following the Comet affair, the *Clarion* has learned from a source close to the Acting Chairman that the
Harrowgate heir "may have perished, or worse, joined an outlaw band." The price on his appearance at roll call
drifted to 11 to 1 by Saturday. The *Clarion* reminds readers of Charter Article XII: "No person convicted of a
felony in any court of the Territory shall hold the Chair." We mention this for no reason. A bookmaker added:
"The Acting Chairman has put money on 'perished'. That's not a bet. That's a hope with a slip."

---

## Chapter 4 (The Hollerhorn Mountains)

**news_21 · The Pickaxe Assay · from `ch4_pickaxe` until `ch4_dead_latin`**
**ASSAY REPORT "ASTONISHINGLY OPTIMISTIC"; ENGINEER SAYS "THE VOCATIVE" TWICE**
A sample from the Number Four adit was assayed on Wednesday at 4.11 ounces to the ton, the richest result in
the district since 1871, by a report bearing the stamp of Hollerhorn Consolidated's own engineer, Dr. Aldous
Penhallow. Dr. Penhallow, asked to confirm, said "Salve, Corneli" to a visitor and then "the vocative! even in
danger!" The *Assay* has re-run the sample at 0.38 ounces to the ton. We print both figures, to two decimal places,
as is our custom.

**news_22 · The Pickaxe Assay · from `ch4_the_grievance` (straight top half)**
**NINE GRIEVANCES READ AT THE BENEVOLENT HALL; SCALES FOUND SHORT ONE IN EIGHT**
Mr. Isaac Thrale read nine grievances to a full Benevolent Hall on Sunday, including deductions for lamp oil, for
the ride in the cage, and for the ventilating fan, which the company stops on Sundays. Mrs. Nora Durrow read the
names of the dead. Ironside men lent to the company broke up the meeting. *(below the fold:)* On Monday night the
company weigh-house scales were found to read short by one part in eight. The *Assay* has tested them. They read
short by 12.5 percent, to one decimal place, which is the most we have ever been able to say for anything in this
town with confidence.

**news_23 · Terminus Clarion · from `ch4_dividend_day` until `ch5_mild_peril`**
**HOLLERHORN DIVIDEND "DELAYED IN TRANSIT"; SHAREHOLDERS ASKED TO "IMAGINE IT"**
The quarterly dividend of Hollerhorn Consolidated Mining Co., "a Harrowgate Transcontinental concern," was
removed from the Sky Line aerial tramway over Bitterwater Gorge on Monday by persons hanging from the cable.
Superintendent Lyle-Ransome, who was having a coffee in a bucket at the time, described the robbers as
"athletic." The H.T. assures shareholders their dividend "exists in principle." *(If Cash returned the
short-weighed eighth:)* Pickaxe miners report that one bar in eight was left on the Benevolent Hall steps with a
note reading "Yours. Weighed properly."

**news_24 · The Pickaxe Assay · from `ch4_mabels_wedding` until `ch4_glory_hole`**
**MINER'S WEDDING "PAID FOR BY PERSONS UNKNOWN WITH A THEME"; SUGAR GROOM DOES NOT RESEMBLE GROOM**
The wedding of a Number Four driller and a laundress on Saturday featured a buffet for two hundred, a string
quartet, and a cake topper the *Assay* measured at 0.19 metres, depicting a tall gentleman who is not the groom.
The theme was announced as "Winter Wonderland." The happy couple say they "had always wanted to marry, but never
at this scale." The groom's "aunt," a large lady skilled with a lariat, danced the first dance with a guest, not
the groom. The *Assay* has no further measurements and wishes them joy, unquantified.

**news_25 · Terminus Clarion (Exchange) · from `ch4_roped_in` until `ch4_glory_hole`**
**HEIR ODDS LENGTHEN TO 14 TO 1 ON RUMOUR OF "MONASTERY, OR PRUSSIA"**
Rumours that the Harrowgate heir has taken holy orders, or the throne of a small Prussian principality (a theory
popularised by the serial *Cash Calloway, Terror of the Rails*, now in its ninth instalment), have pushed the price
on his roll-call appearance to 14 to 1. A side book now offers 3 to 1 that Mrs. Constance Plunkett, founder of the
agency, "has not slept since 1861, as claimed," and 2 to 1 that "nobody has checked." The agency has replied that
it would be happy to be checked "at any hour."

**news_26 · The Pickaxe Assay · from `ch4_glory_hole` (straight)**
**GLORY HOLE SEALED; MARSHAL TAKES TWO; IRONSIDE TAKES THE MOUNTAIN**
The Glory Hole was sealed by Ironside Protective Services and the Territory Marshal Service on Friday night with
the Grim Particulars inside. The vault gallery, the crystal caves and the lower workings flooded. Two members of
the gang were taken by the Marshal. The rest came out by the lower adit and left the Hollerhorns on an ore train
that did not stop. On the wall of the vault gallery, carved very neatly, the rescue crews found the words MR.
QUIET REGRETS THE INCONVENIENCE. RSVP. The *Assay* has no measurement for this. We have tried.

---

## Chapter 5 (The Scorch)

**news_27 · Last Resort Bulletin · from `ch5_mild_peril` until `ch5_grand_reopening`**
**SPA "NEARLY OPEN"; MANAGER "HOPEFUL"; COLD PLUNGE "FULLER THAN EVER, FOR SOME REASON"**
The Last Resort Grand Thermal Spa reports that it is nearly open, as it has been since 1889. The cold plunge pool
has, this month, filled to the brim, thanks to a new Harrowgate water notice diverting Sorry Creek away from the
hamlet of Plenty, whose residents are "welcome to come and look at it." The *Bulletin* welcomes visitors. The
*Bulletin* welcomes any visitors. The *Bulletin* would like you to know the bank next door, the Harrowgate Savings
& Trust, is "very secure and also, we hear, holding the Consolidation fund, if you were wondering, which you
weren't."

**news_28 · Last Resort Bulletin · from `ch5_fort_contrition` until `ch5_one_last_job`**
**FORT CONTRITION "LESS FULL THAN THIS MORNING"; DEPUTY GAGE "LOST HIS PLACE"**
Two prisoners left Fort Contrition, the Marshal's stockade, on Tuesday by a door that was supposed to be locked.
Deputy Marshal Lyman Gage, in command while the Marshal met "a donor" in Last Resort, attempted to read the escaping
party their charges and was obliged to start again from count one three times. The Marshal has returned and
counted the fort. It is short two prisoners and one deputy's dignity, which she has noted.

**news_29 · Last Resort Bulletin (special edition) · from `ch5_grand_reopening`**
**GRAND REOPENING! DISTINGUISHED GUEST ENDORSES WATERS! "SLATE, A LITTLE IRON, AND UNDERNEATH IT, REGRET"**
The Grand Thermal Spa reopened on Saturday for an H.T. pre-Convention excursion, selling bottled Restorative
Water at five dollars and hosting a Distinguished Guest whose name the *Bulletin* agreed not to print, "as is
customary with real ones." The guest sent back one bath for being a degree too warm, was correct, tasted the water
and described its finish in detail, and caused a dead geyser to erupt on cue. The brochure was written in a
beautiful hand by a person the gang will not identify. One delegate's widow said the guest had "the jaw that was
sick on a bishop," which the *Bulletin* cannot confirm but would like to.

**news_30 · Terminus Clarion · from `ch5_tableland_stage` until `ch5_one_last_job`**
**TABLELAND FLYER ROBBED TWICE IN ONE MORNING; "A SUBSCRIBER" ROBBED ELEVENTH TIME, SATISFIED**
The red-wheeled Tableland Flyer stage was stopped on the mesa road by two gangs at once, the Grim Particulars and
the Parch Brothers, with an Ironside escort, and descended the eleven hairpins of the Unwinding "without a driver,
then with a much better one." Passengers included Mr. Gilbert Nettles, corset salesman, robbed for the eleventh
time, who said "it's getting faster, which is nice," and an H.T. land agent carrying forty-one foreclosure notices,
which the *Clarion* describes as "lost in transit, regrettably, into a ravine." A preacher of good manners present
said one outlaw apologised to every man he punched. Mr. Elroy Parch has challenged this outlaw to a duel at noon,
"on behalf of my brother, who nodded."

**news_31 · Terminus Clarion (front page; Harrowgate Roman 96-point) · from `ch5_one_last_job` until `ch6_tea_with_wren`**
**SAVINGS & TRUST ROBBED AT LAST RESORT; BANK MANAGER "OVERCOME"; CLARION: HEIR "CERTAINLY NOT PRESENT"**
The Last Resort branch of the Harrowgate Savings & Trust was entered from below on Friday by the Grim Particulars
and defended by Ironside Protective Services in a gunfight through the bank, the spa's steam rooms and the empty
Grand Hotel. The manager, Mr. Horatio Pellow, was found afterwards in his office saying "Master Cornelius" and "the trust fund,
the trust fund" to a portrait. The *Clarion* states, on the authority of the Acting Chairman, that "no member of
the Harrowgate family was present at, involved in, or anywhere near this crime, and if he were, under Article XII
it would be a pity." Odds on Exchange Street went to 4 to 1, then, after this report, back out to 9. A bookmaker
said: "When the *Clarion* says something certainly didn't happen, that's the best tip in the city."


---

## Chapter 6 (Mudcat Bayou)

**news_32 · The Waterline · from `ch6_crawdad_landing` until `ch6_nobody_watching`**
**RIVER: FOUR FOOT TWO, FALLING. CRAWFISH: FORTY CENTS. TALL MAN AT SUMP'S: "IS THAT A LOT?"**
River down two inches. Grebe's Exchange pays forty cents the bucket this week. A tall man on a Sump's skiff with a
sleepy friend sold his first catch Tuesday and stood a long time looking at it. We told him it is not a lot. He
said it feels like a lot. Fourteen letters at the post office for "Master Cornelius". Miss Arbogast says she will
hold them till called for and not a day less. The Alderman (gator, 4 m) is on the landing again and is not to be
fed. He is on the payroll.

**news_33 · The Waterline · from `ch6_nobody_watching`**
**RIVER: ELEVEN FOOT NINE. LOWSIDE UNDER. FOUR HOUSEHOLDS AND A MULE BROUGHT IN BY ONE MAN IN SKIFF THREE.**
Mudcat rose four feet in the night. Every man with a boat was upriver. Old Thibault Hebb (been through eleven of
these) was asked properly and came. The Rowntrees came off their roof on a rope. Miss Arbogast came with the mail,
all of it. A mule came. The man in skiff three would not give his name for the church book. The Mayor wrote in
"Tall, Polite". The church fed everybody. Somebody left a bowl of stew on the back pew. It was very good. It was a
different stew.

**news_34 · Terminus Clarion · from `ch6_the_genuine_article` until `ch6_stiltwater`**
**"HEIR NOT ABOARD," REPORTS SOCIETY COLUMNIST FROM RIVERBOAT; "SAW ONLY A PROFESSOR. DEFROCKED."**
Our society columnist aboard a Mudcat riverboat gaming salon this week sent word by carrier pigeon that rumours of
the Harrowgate heir at the high table "were unfounded; the gentleman was a defrocked professor travelling with his
private secretary, a Doctor Pratt, LL.D." The *Clarion* is happy to put the rumour to rest. Separately, Mr. Aldridge
Clutterbuck-Hale, land speculator, reports losing eleven Big Lonesome farm notes at cards to "a professor," and the
chandelier. Mr. Clutterbuck-Hale bought the notes from the Harrowgate Savings & Trust at nine cents on the dollar
and asks how a professor can hold a pistol "like *that*."

**news_35 · Terminus Clarion · from `ch6_stiltwater` until `ch7_odds_on` · (the Clarion's account; the player knows better)**
**"OUTLAW NEST" IN SWAMP "RELOCATED TO ELSEWHERE" BY IRONSIDE; ACTING CHAIRMAN CALLS IT "A LOVELY PLACE"**
Ironside Protective Services report the "successful relocation" of an outlaw settlement on stilts in Mudcat Bayou
called Stiltwater, acting on information from "a former bank clerk of exceptional precision," now Vice-President of
Relocations, a new post. The settlement was found to be defended. It is now, the report says, "somewhat lower." The
Acting Chairman assures readers that nobody was evicted: "Some people were relocated to elsewhere, which is a lovely
place." *(In the margin of the copy found at Crawdad Landing, in Corny's neat hand: "Defended successfully. Report
inaccurate. Filed correction with the agency. — C.W., Status: Unresponsive.")*

---

## Chapter 7 (Grand Terminus)

**news_36 · Terminus Clarion (Convention Supplement) · from `ch7_the_big_city` until `ch7_roll_call`**
**THE CONVENTION: A READER'S GUIDE TO THE ROLL CALL, THE CHAIR, AND ARTICLE FOURTEEN, WHICH NOBODY HAS HEARD OF**
At the closing session in the Palace of Progress, Judge Ellery Stroud will call the roll of the Harrowgate
Transcontinental. Under **Article IX**, the late Chairman's heir must answer "Present" in person before the closing
gavel or the Chair passes to the Acting Chairman in perpetuity. Under **Article XII** ("I wrote it; I'm very proud
of it," Judge Stroud tells us), no felon may hold the Chair. Under **Article XIV**, the seated Chair may once name a
successor "of sound character, by acclamation of the Convention," a clause the *Clarion* could not find anyone to
explain except a lady from the Plunkett agency, who has read the charter forty-one times and explained it for two
hours. The *Clarion* includes Mrs. Marchbanks's seating chart (4 months' work) as a pull-out. Do not lose it. She
will know.

**news_37 · The Penny Complaint (broadside) · from `ch7_odds_on` until `ch7_the_eve`**
**IRONSIDE BAGMAN LAYS $5,000 THE HEIR "WON'T SHOW"; ASKED HOW HE'S SO SURE, SAYS NOTHING, FIRMLY**
At Ormsby's Commission Rooms on Exchange Street this week, a man in a grey coat laid five thousand dollars that the
Harrowgate heir will not answer the roll, "for the account of H.T. Property Protection." Miss Columbine Ormsby,
bookmaker, has posted a note on the Slate: "WHEN A MAN BETS LIKE HE KNOWS, ASK HIM HOW." The price on the heir has
drifted from 9 to 1 out to 20 to 1. A small syndicate of out-of-town investors took sixty-one dollars of it at 12,
and a gentleman disguised as a monk spent the afternoon telling everyone the heir is in Prussia. The *Complaint*
complains about all of it, and especially the monk, who tipped too well to be a monk.

**news_38 · The Tracklayers' Weekly · from `ch7_longshore` until `ch7_roll_call` · Cover: none; Trust +2 if the Captain reads it aloud (once)**
**SIXTY CASES OF GELATINE OFF THE "DILIGENCE": FOR THE STATIONS AT ADEQUATE, HALFWAY TANK, HUMBLE PIE JUNCTION, AND THORNE'S CROSSING**
*The Weekly* has seen the manifest. Phase Two of the Plan of Consolidation includes demolishing the "redundant"
stations of the Big Lonesome Branch with blasting gelatine shipped under Ironside seal. The men who built those
stations are in this city. Several are reading this. *The Weekly* asks them to come to the Palace of Progress on the
last day of the Convention, not to make trouble, but to watch the roll call, because if anybody answers "Present",
he should have to look at them while he does it. *(No joke. Straight. Printed in English and Chinese.)*

**news_39 · Terminus Clarion (front page, the edition that ran; reads by ending) · from `ch7_roll_call`**
Before `ch7_stop_press`, the *Clarion* had typeset "HEIR A FELON: CONVICTED IN ABSENTIA." Lettie reset it. What
actually ran depends on the ending:
- `[PEOPLE]` **HEIR ANSWERS "PRESENT," SELLS BRANCH LINE FOR ONE DOLLAR, NAMES COUSIN, LEAVES. BOARD VOTES
  UNANIMOUSLY FOR WHOEVER SPOKE LAST.** *Mr. Ogilvy was awake. Bookmakers paid out at 20 to 1 and fainted. A
  locomotive entered by the north wall. "Not part of the programme," said the programme.*
- `[COUSIN]` **MISS WINIFRED HARROWGATE CHAIR OF THE H.T.; HEIR "RIDES OUT AN OUTLAW, AS IS HIS RIGHT."** *Article
  XIV used for the first time in forty-two years. Mrs. Plunkett checked her watch. "Four minutes to spare."*
- `[HORSE]` **H.T. BOARD ELECTS A HORSE.** *Unanimously. The horse abstained.*
- `[CHAIRMAN+]` **CORNELIUS HARROWGATE IV TAKES THE CHAIR; FIRST ACT: REOPENS FORTY BRANCH LINES "OUT OF
  SENTIMENT"; SECOND ACT: LEAVES BY THE WINDOW.**
- `[CHAIRMAN-]` **NEW CHAIRMAN "EFFICIENT, RATIONAL, REGRETTABLE"; CLARION "DELIGHTED"; NOBODY ELSE COMMENTS.**
- `[WALKOUT+L]` / `[WALKOUT-L]` **HEIR STANDS SILENT; GAVEL FALLS; THADDEUS HARROWGATE CHAIRMAN IN PERPETUITY.**
  *(`[WALKOUT+L]` adds, in a late box:)* *Marshal Bligh "has a warrant and is reading it slowly."*
- Every ending, bottom of the page: *ENGINE THROUGH EXPOSITION WALL "NOT PART OF THE PROGRAMME"* (that headline is
  `joke_news_19`; this is the article under it: "The Palace of Progress's north wall, 1.2 m of brick on a rubble
  core, was found by the *Iron Sovereign* to be 'a suggestion.'")

---

## Epilogue (Hickory Hollows)

**news_40 · Second Thoughts Gazette · from `ep_second_thoughts`**
**ONE YEAR ON: THE HARROWGATE HEIR IS [REVISED] [REVISED AGAIN] [SEE BELOW]**
The *Gazette* reported last autumn that the heir had taken the Chair. On reflection, we reported that he had not.
On further reflection, the *Gazette* has asked him, as he is camped in Turnback Hollow and buys our paper with
exact change, which he can now make. He said: *(by ending)*
- `[PEOPLE]` "I'm a brakeman on the Big Lonesome Branch. I stopped two hundred metres short of Humble Pie Junction
  on Tuesday. The passengers enjoyed the walk."
- `[COUSIN]` "My cousin runs the railroad. She runs it beautifully. I rob it occasionally, with notice, for morale."
- `[CHAIRMAN+]` "I run the railroad. Every Friday it is robbed by arrangement. I watch from the caboose. I shout
  which side the safe is on."
- `[CHAIRMAN-]` "Mr. Harrowgate's secretary replied on his behalf: 'The Chairman is unavailable.' On reflection, he
  was in the Courtesy, in a bath, alone. We have decided not to revise that."
- `[WALKOUT+L]` "Uncle got twelve years. One per article. He keeps the prison's accounts. They balance. I'm told it
  upsets him."
- `[WALKOUT-L]` "Everything is exactly as bad as it was. I am having a lovely time. My cousin has joined us. My
  mother sent a telegram: PROUD OF YOU. STILL CROSS. WRITE."
The *Gazette* also notes Marshal Bligh's retirement, Marshal Gage's appointment ("count one, first, at last"), and
that the bookmakers of Grand Terminus have closed the book on the heir "for good, and with relief." The *Gazette*
reserves the right to reconsider all of the above.

---

## Odds on the heir, at a glance

| When | Paper | Price (against his answering the roll) | Why it moved |
|---|---|---|---|
| Ch1 open | Clarion (news_01) | 9 to 1 | six years missing (bible 5.6) |
| after `ch2_harvest_ball` | Clarion (news_12) | 7 to 1, then 9 | dowagers saw a handsome waiter |
| after `ch3_receipts` | Clarion (news_20) | 11 to 1 | "may have perished in fog" |
| after `ch4_roped_in` | Clarion (news_25) | 14 to 1 | monastery, or Prussia |
| after `ch5_one_last_job` | Clarion (news_31) | 4 to 1, then 9 | the bank manager fainted; the Clarion denied it |
| Ch7 open | Penny Complaint (news_37) | 9 to 1 | as at Ch7 start in `ch7_odds_on` |
| after `ch7_odds_on` | Penny Complaint (news_37) | 12, then 20 to 1 | the gang's rumours and Royce Vint's $5,000 |
| after `ch7_roll_call` | Clarion (news_39) | paid out | ending-dependent |

## New characters

None. Every named speaker or byline is canon (`characters.md`, `plot-additions/*.md`, mission character
files): Cyrus Ledbetter, Maude Penrose, Columbine Ormsby, Royce Vint, Flapjack, Anders Bergquist, Lieutenant
Gideon Hask, Superintendent Blankenship, Dr. Aldous Penhallow, Isaac Thrale, Nora Durrow, Superintendent
Lyle-Ransome, Mrs. Abernethy, Miss Arbogast, Thibault Hebb, the Rowntrees, Aldridge Clutterbuck-Hale, Gilbert
Nettles, Elroy Parch, Horatio Pellow. Papers new in this file (not characters): *Humble Pie Almanack & Advertiser*, *The Pickaxe
Assay*, *Last Resort Bulletin*, *The Waterline*. The Last Resort bank manager is canon `chr_horatio`, Mr. Horatio
Pellow (`missions/ch5/_characters_repo.md`).

## Counts

| Item | Count |
|---|---|
| Newspaper entries (headline + article) | 40 (Ch1 7, Ch2 7, Ch3 6, Ch4 6, Ch5 5, Ch6 4, Ch7 4, Epilogue 1) |
| Ending-variant front pages | 7 (news_39) + 6 (news_40) |
| Entries carrying bookmakers' odds on the heir | 7 (news_01, 12, 20, 25, 31, 37, 39) |
| Straight (no-joke) entries | 4 (news_14, news_19, news_26, news_38) + straight top halves of news_16 and news_22 |
| Papers | 10 (6 canon, 4 new) |
| New named characters | 0 |
