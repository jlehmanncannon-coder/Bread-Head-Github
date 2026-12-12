/**
 * Names and signs, in the game's deadpan voice. Pure. Canon shop names come from story/jokes.md
 * (joke_shop_nn) and the Chapter 1 missions; everything else is generated from a few dry pools,
 * seeded by the settlement id, with the town's motto worked into its civic signage.
 * Lettering is the kit's 5x7 font: ASCII capitals and punctuation only (no cent sign).
 */
import { Prng } from './geom';

export interface SignNames { name: string; signText: string; signSub: string }

/** Proprietor surnames, plain and a little tired. */
const SURNAMES = ['HAVERTY', 'CRUMP', 'BRANDT', 'TUBB', 'FITCH', 'PELL', 'MOTT', 'DUNNING', 'KEEL', 'POOLE', 'STOKES', 'ODELL', 'VOSS', 'BIDDLE',
  'GRUBB', 'TOLLIVER', 'HALVERSON', 'MEEK', 'PRUITT', 'SNELL', 'CODDINGTON', 'WHITBY', 'LOWRY', 'PENNIMAN', 'BASCOMB', 'FAIRWEATHER', 'GOODE', 'TRUAX'];

/** Second lines by kind. */
const SUBS: Record<string, string[]> = {
  general_store: ['WE HAVE MOST THINGS', 'IF WE DONT HAVE IT, YOU DONT NEED IT', 'EVERYTHING A MAN NEEDS', 'PRICES FIRM. COUNTER FIRMER.'],
  saloon: ['DRINKS. CHAIRS. MOSTLY BOTH.', 'NO SHOOTING BEFORE NOON', 'WHISKEY AS ADVERTISED', 'PIANO TUNED 1879'],
  hotel: ['BEDS, MOSTLY FLAT', 'ROOMS BY THE NIGHT OR THE HOUR. NIGHT PREFERRED.', 'NOW WITH DOORS', 'QUIET AFTER TEN. ALLEGEDLY.'],
  sheriff: ['JAIL: MOSTLY ESCAPE-PROOF', 'WIPE YOUR BOOTS. YOU ARE UNDER ARREST.', 'FINES PAYABLE ON ACCOUNT', 'OPEN. UNFORTUNATELY.'],
  bank: ['YOUR MONEY, PROBABLY SAFE', 'EST. RECENTLY', 'VAULT: DO NOT ASK', 'INTEREST 1 PCT. ENTHUSIASM 0.'],
  livery: ['HORSES WELCOME. PEOPLE TOLERATED', 'BOARD BY THE DAY', 'WE DO NOT BOARD HATS'],
  stable: ['HAY. OATS. OPINIONS.', 'BOARD BY THE DAY', 'HORSES WELCOME'],
  blacksmith: ['IRON BENT TO ORDER', 'SHOES FOR HORSES ONLY', 'HOT. DO NOT TOUCH.'],
  gunsmith: ['NO DRUNKS, NO CHILDREN', 'REPAIRS. NO QUESTIONS. SOME QUESTIONS.', 'IT IS ALWAYS LOADED'],
  doctor: ['TEETH. BONES. MISC.', 'MOST PATIENTS RECOVER', 'HOURS: WHEN SOBER'],
  undertaker: ['PINE 4 DOLLARS. OAK 9.', 'WE WILL SEE YOU SOON', 'MEASUREMENTS TAKEN FREE'],
  barber: ['SHAVE. HAIRCUT. EXTRACTIONS.', 'HOT TOWELS, WARM OPINIONS', 'NO MOUSTACHE TOO SMALL'],
  tailor: ['EVERYTHING SHOWS IN THE INSEAM', 'ALTERATIONS. NO REFUNDS.', 'MEASURED TWICE, CUT EVENTUALLY'],
  newspaper: ['ALL THE NEWS THAT FITS', 'PRINTED WEEKLY. READ YEARLY.', 'NOTHING HAPPENED AGAIN'],
  post_office: ['MAIL. TELEGRAMS. WAITING.', 'LETTERS ARRIVE EVENTUALLY', 'POSTAGE DUE'],
  telegraph: ['WORDS BY THE WORD', 'STOP'],
  church: ['SERVICES SUNDAY. ATTENDANCE MANDATORY-ISH.', 'ALL WELCOME. MOST FORGIVEN.', 'BELL RUNG BY APPOINTMENT'],
  chapel: ['SMALL BUT SINCERE', 'ALL WELCOME'],
  school: ['SPELLING IS IMPORTENT', 'NO GUNS IN CLASS', 'READING, WRITING, RECESS'],
  assay_office: ['IS IT GOLD? PROBABLY NOT.', '50 CENTS TO FIND OUT FOR CERTAIN'],
  bathhouse: ['HOT BATHS 25 CENTS. VERY HOT 30.', 'WATER CHANGED WEEKLY', 'SOAP EXTRA'],
  land_office: ['LAND! MOSTLY DIRT.', 'CLAIMS FILED, DISPUTES SOLD SEPARATELY'],
  butcher: ['FRESH-ISH', 'CUTS OF ALL KINDS', 'ASK NO QUESTIONS'],
  bakery: ['OUR PIES ARE GOOD. YOU SAY.', 'BREAD DAILY. PIE SOMETIMES.'],
  fence: ['BOUGHT AND SOLD. MOSTLY SOLD.', 'NO QUESTIONS ASKED. NONE ANSWERED.', 'PREVIOUSLY OWNED'],
  opera_house: ['TONIGHT: A PLAY. PROBABLY.', 'CULTURE, REGRETTABLY', 'SEATS FOR 200. AUDIENCE 9.'],
  stockyards: ['2,000 HEAD. NO HEADS COUNTED.', 'MIND WHERE YOU STEP'],
  company_store: ['ALL PRICES IN SCRIP. ALL SCRIP IN DEBT.', 'THE COMPANY THANKS YOU'],
  boarding_house: ['ROOMS. WALLS EXTRA.', 'NO COOKING. NO SINGING.', 'CLEAN SHEETS ON REQUEST'],
  chop_house: ['MEAT. POTATOES. NAPKINS.', 'TODAYS SPECIAL: YESTERDAYS', 'EAT HERE. OR DONT.'],
  trading_post: ['TRADES MADE. FAIR ONES RARE.', 'FURS, FEED, FISHHOOKS'],
  tea_room: ['PINKIES UP', 'ELBOWS OFF THE TABLE', 'SCONES. STRICTLY.'],
  temperance_hall: ['NO.', 'MEETINGS NIGHTLY. REGRETS DAILY.'],
  feed_store: ['FEED. SEED. NEED.', 'OATS BY THE SACK'],
  default: ['OPEN', 'MOSTLY OPEN', 'OPEN TILL CLOSED', 'EST. 1880-SOMETHING', 'NO CREDIT', 'IT WILL DO'],
};

/** Canon names: story/jokes.md section 4 and Chapter 1 (Adequate). */
const CANON: Record<string, Record<string, SignNames>> = {
  adequate: {
    general_store: { name: "Haverty's General Store", signText: "HAVERTY'S GENERAL STORE", signSub: 'EVERYTHING A MAN NEEDS AND NOTHING HE WANTS' },
    saloon: { name: 'The Reasonable Saloon', signText: 'THE REASONABLE SALOON', signSub: 'PRICES: REASONABLE. SERVICE: ADEQUATE.' },
    livery: { name: "Crump's Livery", signText: "CRUMP'S LIVERY", signSub: 'WE BOARD HORSES. WE DO NOT BOARD HATS. ASK US WHY.' },
    gunsmith: { name: "Brandt's Gunsmithing", signText: "BRANDT'S GUNSMITHING", signSub: "NO DRUNKS, NO CHILDREN, NO 'SHOOTING IRONS'." },
    barber: { name: 'Adequate Barber & Bath', signText: 'ADEQUATE BARBER & BATH', signSub: 'HOT BATHS 25 CENTS. VERY HOT BATHS 30 CENTS.' },
    undertaker: { name: 'Undertaker, Adequate', signText: 'UNDERTAKER', signSub: 'PINE 4 DOLLARS. OAK 9 DOLLARS. ASK ABOUT OUR EVENING DRESS.' },
    sheriff: { name: "Sheriff's Office & Jail", signText: 'SHERIFF', signSub: 'D. FITCH. ORDINANCES ENFORCED.' },
    bank: { name: 'Bank of Adequate', signText: 'BANK OF ADEQUATE', signSub: 'YOUR MONEY, PROBABLY SAFE' },
    hotel: { name: 'Hotel Adequate', signText: 'HOTEL ADEQUATE', signSub: 'BEDS, MOSTLY FLAT' },
    stable: { name: 'Second Livery', signText: 'THE OTHER LIVERY', signSub: 'NOT CRUMPS. ALSO FINE.' },
    saloon_2: { name: 'The Other Saloon', signText: 'THE OTHER SALOON', signSub: 'FOR WHEN THE FIRST ONE IS REASONABLE' },
    opera_house: { name: 'Adequate Opera House', signText: 'OPERA HOUSE', signSub: 'TONIGHT: SOMETHING. PROBABLY.' },
    newspaper: { name: 'The Adequate Observer', signText: 'THE ADEQUATE OBSERVER', signSub: 'WE SAW IT. IT WAS FINE.' },
    train_station: { name: 'Adequate Station', signText: 'ADEQUATE', signSub: 'H.T. TRAINS STOP HERE. SOMETIMES.' },
  },
  humble_pie: { bakery: { name: 'Humble Pie Bakery', signText: 'HUMBLE PIE BAKERY', signSub: "OUR PIES ARE GOOD. WE DON'T LIKE TO SAY. YOU SAY." } },
  splinter: { company_store: { name: 'Splinter Company Store', signText: 'SPLINTER COMPANY STORE', signSub: 'ALL PRICES IN SCRIP. ALL SCRIP IN DEBT.' } },
  pickaxe: { assay_office: { name: 'Pickaxe Assay Office', signText: 'PICKAXE ASSAY OFFICE', signSub: 'IS IT GOLD? PROBABLY NOT. 50 CENTS TO FIND OUT.' } },
  last_resort: { grand_sanatorium: { name: 'Last Resort Grand Thermal Spa', signText: 'GRAND THERMAL SPA', signSub: 'RESTORATIVE WATERS. RECENTLY RESTORED. PLEASE COME.' } },
  tolerable: {
    saloon: { name: 'The Slightly Better Saloon', signText: 'THE SLIGHTLY BETTER SALOON', signSub: 'BETTER THAN THE ONE IN ADEQUATE' },
    hotel: { name: 'Hotel Tolerable', signText: 'HOTEL TOLERABLE', signSub: 'BEDS, MOSTLY FLAT' },
    bank: { name: 'Bank of Tolerable', signText: 'BANK OF TOLERABLE', signSub: 'SLIGHTLY SAFER THAN ADEQUATE' },
  },
};

/** Capitalised town name for lettering. */
export const upper = (s: string): string => s.toUpperCase().replace(/[^A-Z0-9 .,'&!?:\-()]/g, '');

/**
 * Name and sign for a building. `n` counts earlier buildings of the same kind in the town
 * (the second saloon is "The Other Saloon").
 */
export function signFor(settlement: { id: string; name: string; motto: string }, kind: string, n: number, baseSign: string): SignNames {
  const canon = CANON[settlement.id]?.[n > 0 ? `${kind}_${n + 1}` : kind];
  if (canon) return canon;
  const rng = new Prng(`${settlement.id}:${kind}:${n}`);
  const town = upper(settlement.name);
  const pool = SUBS[kind] ?? SUBS.default!;
  const sub = rng.pick(pool);
  const surname = rng.pick(SURNAMES);
  const plain = baseSign || kind.replace(/_/g, ' ').toUpperCase();
  let signText: string;
  switch (kind) {
    case 'saloon': signText = n === 0 ? rng.pick([`THE ${town} SALOON`, `${surname}'S SALOON`, 'THE LAST CHANCE', 'THE WATERING HOLE']) : rng.pick(['THE OTHER SALOON', 'THE SECOND SALOON', 'THE QUIETER SALOON']); break;
    case 'general_store': case 'trading_post': case 'company_store': case 'feed_store': signText = rng.chance(0.5) ? `${surname}'S ${plain}` : `${town} ${plain}`; break;
    case 'hotel': signText = rng.pick([`HOTEL ${town}`, `THE ${surname} HOUSE`, 'THE ROYAL (ISH) HOTEL']); break;
    case 'bank': signText = `BANK OF ${town}`; break;
    case 'gunsmith': case 'blacksmith': case 'tailor': case 'barber': case 'butcher': case 'bakery': signText = `${surname}'S ${plain}`; break;
    case 'livery': case 'stable': signText = rng.chance(0.6) ? `${surname}'S ${plain === 'STABLE' ? 'LIVERY' : plain}` : `${town} LIVERY`; break;
    case 'newspaper': signText = `THE ${town} ${rng.pick(['OBSERVER', 'MUMBLER', 'ADEQUATE GAZETTE', 'WEEKLY', 'CLARION'])}`.replace(' ADEQUATE GAZETTE', ' GAZETTE'); break;
    case 'church': case 'chapel': signText = rng.pick([`FIRST CHURCH OF ${town}`, `${town} ${plain}`, 'CHURCH OF THE MODEST HOPE']); break;
    case 'train_station': signText = town; break;
    default: signText = plain;
  }
  const name = signText.toLowerCase().replace(/(^|[\s(&'-])([a-z])/g, (_m, a: string, b: string) => a + b.toUpperCase()).replace(/'S\b/g, "'s");
  return { name, signText, signSub: sub };
}

/** The town-limit sign: name, motto, population (the motto from the world data). */
export function townLimitText(settlement: { name: string; motto: string; population: number }, popOverride?: string): { townName: string; motto: string; population: string | number } {
  return { townName: upper(settlement.name), motto: upper(settlement.motto), population: popOverride ?? settlement.population };
}

/** Street names. */
export function streetName(settlementId: string, kind: string, i: number): string {
  if (kind === 'main') return 'Main Street';
  const rng = new Prng(`${settlementId}:street:${kind}:${i}`);
  const list = kind === 'cross'
    ? ['Second Street', 'Front Street', 'Church Street', 'Depot Street', 'Ordinance Street', 'Elbow Street', 'Mild Street', 'Also Street']
    : ['Back Street', 'Third Street', 'Wash Lane', 'Pump Lane', 'Gossip Row', 'Fence Row', 'Hope Street', 'Muddle Lane'];
  return list[(i + Math.floor(rng.next() * list.length)) % list.length]!;
}

/** Epitaphs for headstones (story/jokes.md section 9, minus the one that is never a joke). */
export const EPITAPHS = [
  'HERE LIES EZRA POOLE|HE SAID HOLD MY HAT|NOBODY HELD HIS HAT',
  'JEB TOLLIVER|1841-1889|HE WAS RIGHT|ABOUT THE BRIDGE',
  "MARTHA KEEL|SHE TOLD THEM|IT WASN'T A MUSTANG",
  'HERE LIES A STRANGER|HE PAID FOR|HIS DRINKS',
  'HERE LIES ONE|WHO WAS ALMOST|ON TIME',
  'ELIJAH STOKES|BANK CLERK|FOUR DOLLARS SHORT',
  'HERE LIES A|HARROWGATE|SHAREHOLDER|DIVIDEND PENDING',
  'ABEL DUNNING|HE NAPPED',
  'HERE LIES THE BEST|HORSE IN ADEQUATE|SHE WAS ADEQUATE',
  'UNKNOWN COWBOY|IT WAS A TRAIN',
];
