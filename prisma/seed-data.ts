/**
 * Static content for the seed: sports, crews, real South Florida meeting points,
 * people, and hand-written session titles. Kept separate from seed.ts so the
 * seeding logic stays readable.
 */

export const SPORTS = [
  { slug: "spearfishing", name: "Spearfishing", icon: "\u{1F3F9}", category: "water" },
  { slug: "scuba", name: "Scuba", icon: "\u{1F93F}", category: "water" },
  { slug: "freediving", name: "Freediving", icon: "\u{1F30A}", category: "water" },
  { slug: "kitesurfing", name: "Kitesurfing", icon: "\u{1FA82}", category: "air" },
  { slug: "surfing", name: "Surfing", icon: "\u{1F3C4}", category: "water" },
  { slug: "sailing", name: "Sailing", icon: "\u{26F5}", category: "water" },
  { slug: "mtb", name: "Mountain Biking", icon: "\u{1F6B5}", category: "land" },
  { slug: "trail", name: "Trail & Hiking", icon: "\u{1F97E}", category: "land" },
  { slug: "climbing", name: "Rock Climbing", icon: "\u{1F9D7}", category: "land" },
  { slug: "snow", name: "Ski & Snowboard", icon: "\u{1F3C2}", category: "snow" },
] as const;

/** 12 crews: all 10 sports in Miami, plus the two crews that exist because the
 *  water is better an hour north and an hour south. */
export const CREWS = [
  {
    slug: "spearfishing-miami",
    sport: "spearfishing",
    metro: "Miami",
    name: "Miami Spearfishing",
    description:
      "Shore dives, drop-offs and the occasional charter split four ways. Everyone here shoots their own fish and cleans it on the dock. Free-shafters and reel guys both welcome; nobody is here to guide you.",
  },
  {
    slug: "spearfishing-keys",
    sport: "spearfishing",
    metro: "Florida Keys",
    name: "Keys Spearfishing",
    description:
      "Islamorada down to Marathon. Longer runs, better viz, earlier alarms. Most trips leave a Miami parking lot at 4am, so post your seat count when you post the session.",
  },
  {
    slug: "scuba-miami",
    sport: "scuba",
    metro: "Miami",
    name: "Miami Scuba",
    description:
      "Certified divers looking for a buddy, not an instructor. Wrecks off Key Biscayne, reef when the wind lays down. Bring your own card, your own gear and your own plan.",
  },
  {
    slug: "scuba-palm-beach",
    sport: "scuba",
    metro: "Palm Beach",
    name: "Palm Beach Scuba",
    description:
      "Blue Heron Bridge on slack tide and Gulf Stream drifts out of Riviera Beach. The bridge is the best shore dive in the country and it is free — you just have to be standing in the water at the right 40 minutes.",
  },
  {
    slug: "freediving-miami",
    sport: "freediving",
    metro: "Miami",
    name: "Miami Freediving",
    description:
      "Line sessions, CO2 tables and reef days. Strict one-up-one-down, no exceptions, no matter how shallow you think it is. If you have never trained with a buddy system, come to a CURIOUS session first.",
  },
  {
    slug: "kitesurfing-miami",
    sport: "kitesurfing",
    metro: "Miami",
    name: "Miami Kitesurfing",
    description:
      "Crandon on a proper east fill, Matheson when it is light and glassy. We post wind calls the night before and again at dawn. Self-rescue is the entry requirement, not a nice-to-have.",
  },
  {
    slug: "surfing-miami",
    sport: "surfing",
    metro: "Miami",
    name: "Miami Surfing",
    description:
      "Yes, there are waves here. Roughly eleven days a year, and this is how you find out which eleven. Haulover on a hard NE swell, and a group text that becomes a road trip when it is flat.",
  },
  {
    slug: "sailing-miami",
    sport: "sailing",
    metro: "Miami",
    name: "Miami Sailing",
    description:
      "Crew slots on other people's boats, mostly. Beer-can races Wednesdays out of the Grove, day sails to Boca Chita, and the odd delivery when someone needs hands.",
  },
  {
    slug: "mtb-miami",
    sport: "mtb",
    metro: "Miami",
    name: "Miami MTB",
    description:
      "Oleta and Virginia Key, which is all we have and is honestly better than it has any right to be. Tight, rooty, fast. Full-face for the north loops if you value your teeth.",
  },
  {
    slug: "trail-miami",
    sport: "trail",
    metro: "Miami",
    name: "Miami Trail & Hiking",
    description:
      "Flat, hot, and longer than it looks. Sunrise runs at Cape Florida, Everglades loops in the shoulder season, and slow social miles for anyone building back up.",
  },
  {
    slug: "climbing-miami",
    sport: "climbing",
    metro: "Miami",
    name: "Miami Climbing",
    description:
      "There is no rock in Miami. So this crew is gym sessions during the week and a van to Tampa or north Georgia when someone organises it. Lead-certified members post outdoor days.",
  },
  {
    slug: "snow-miami",
    sport: "snow",
    metro: "Miami",
    name: "Miami Ski & Snowboard",
    description:
      "A crew that exists for six weeks a year and a group chat that never stops. Trip planning starts in September. If you are reading this in August, you are already late.",
  },
] as const;

/** Real meeting points, with coordinates for the map pin. */
export const PLACES = {
  blueHeron: {
    name: "Blue Heron Bridge, Riviera Beach",
    lat: 26.7836,
    lng: -80.0436,
    notes: "Park at Phil Foster Park. Meet at the east picnic tables. Bridge is a marine preserve — look, do not take.",
  },
  neptune: {
    name: "Neptune Memorial Reef, Key Biscayne",
    lat: 25.6742,
    lng: -80.0975,
    notes: "Boat dive, 3.25 miles off Key Biscayne. We leave from Crandon Marina, lines off at the posted time.",
  },
  alligator: {
    name: "Alligator Reef, Islamorada",
    lat: 24.8511,
    lng: -80.6183,
    notes: "Meet at Robbie's, boat leaves from the ramp. Long drive — coordinate carpools in the thread.",
  },
  pompano: {
    name: "Pompano Drop-Off",
    lat: 26.2379,
    lng: -80.0728,
    notes: "Beach entry at the north lot, swim out to the second reef line. Flag is mandatory, current runs north.",
  },
  crandon: {
    name: "Crandon Park, Key Biscayne",
    lat: 25.7158,
    lng: -80.1553,
    notes: "Kite launch is the south end past the marina. $9 to park. Rig on the grass, not the sand.",
  },
  matheson: {
    name: "Matheson Hammock",
    lat: 25.6771,
    lng: -80.2609,
    notes: "Launch off the atoll side. Shallow and forgiving, gets crowded after 5pm.",
  },
  haulover: {
    name: "Haulover Beach",
    lat: 25.9043,
    lng: -80.122,
    notes: "North lot by the inlet. Sandbar sets up on the north side of the jetty.",
  },
  regatta: {
    name: "Regatta Park, Coconut Grove",
    lat: 25.728,
    lng: -80.24,
    notes: "Meet at the Coconut Grove Sailing Club dinghy dock. Soft-soled shoes only on deck.",
  },
  bocaChita: {
    name: "Boca Chita Key, Biscayne NP",
    lat: 25.5203,
    lng: -80.1738,
    notes: "Sail down from the Grove, raft up inside the harbour wall. No fresh water on the island — bring your own.",
  },
  oleta: {
    name: "Oleta River State Park, North Miami",
    lat: 25.9231,
    lng: -80.14,
    notes: "Meet at the bike rental hut lot. $6 entry per car. North loops are the technical ones.",
  },
  virginiaKey: {
    name: "Virginia Key North Point",
    lat: 25.748,
    lng: -80.149,
    notes: "Park at the north point lot. Trailhead is behind the historic beach sign.",
  },
  sharkValley: {
    name: "Shark Valley, Everglades",
    lat: 25.757,
    lng: -80.766,
    notes: "Meet in the visitor centre lot. 15 mile paved loop, zero shade, alligators on the path — go around them.",
  },
  capeFlorida: {
    name: "Bill Baggs Cape Florida",
    lat: 25.6667,
    lng: -80.158,
    notes: "Meet at the lighthouse lot. $8 per car, or split one. Beach section is at the end, not the start.",
  },
  verticalVentures: {
    name: "Vertical Ventures, Tampa",
    lat: 27.964,
    lng: -82.439,
    notes: "Four hours each way. Van leaves from the Grove, we split gas at the end of the day.",
  },
  puntaRoca: {
    name: "Punta Roca, La Libertad, El Salvador",
    lat: 13.487,
    lng: -89.322,
    notes: "Fly into SAL, we have a shuttle booked. Right-hand point break over rock — this is not a beginner wave.",
  },
  canmore: {
    name: "Canmore, Alberta",
    lat: 51.089,
    lng: -115.359,
    notes: "Fly into Calgary, 90 min shuttle. Lodging is a shared cabin, four bunk rooms.",
  },
} as const;

export type PlaceKey = keyof typeof PLACES;

/** 40 people. Bios are short because real ones are. */
export const PEOPLE = [
  { name: "Gabriel Castro", bio: "Spearo first, everything else second. If the viz is good I am not answering my phone.", phone: true, id: true },
  { name: "Marisol Vega", bio: "Divemaster who does not want to work on her days off. Just want a buddy who checks their own gauges.", phone: true, id: true },
  { name: "Danny Okafor", bio: "Kite in the afternoon, bike at night. Sunburnt permanently.", phone: true, id: false },
  { name: "Priya Raman", bio: "Freediver, 32m constant weight. Working on equalisation, always.", phone: true, id: true },
  { name: "Tomas Herrera", bio: "Sailed here from Cartagena in 2019 and never left. Will crew on anything.", phone: true, id: true },
  { name: "Alina Petrov", bio: "Trail runner. Heat is a feature.", phone: false, id: false },
  { name: "Marcus Bell", bio: "Rescue diver, EMT. I carry the O2 kit so somebody has to.", phone: true, id: true },
  { name: "Sofia Delgado", bio: "Grew up on a Hobie in the Grove. Now I mostly kite.", phone: true, id: false },
  { name: "Ren Nakamura", bio: "Climbing plastic until somebody drives me to real rock.", phone: true, id: false },
  { name: "Camille Boucher", bio: "Snowboarder in exile. Currently a mountain biker.", phone: false, id: false },
  { name: "Andre Silva", bio: "Lobster season is a religious holiday.", phone: true, id: true },
  { name: "Hana Yildiz", bio: "Surfer, mostly disappointed. Occasionally not.", phone: true, id: false },
  { name: "Jonas Feldman", bio: "Nitrox, doubles, and an unreasonable number of dive lights.", phone: true, id: true },
  { name: "Lucia Moreno", bio: "Ex-lifeguard. Comfortable in current, less comfortable on a bike.", phone: true, id: true },
  { name: "Kofi Mensah", bio: "Cat 3 roadie converted to dirt. Oleta north loop, most mornings.", phone: true, id: false },
  { name: "Beatriz Lima", bio: "Freedive instructor. Off the clock here.", phone: true, id: true },
  { name: "Nate Kowalski", bio: "Owns the truck, therefore organises the trips.", phone: true, id: true },
  { name: "Yara Haddad", bio: "Hiking the flat stuff and calling it training.", phone: false, id: false },
  { name: "Elias Braun", bio: "Kite foiler. Will talk your ear off about wind forecasting.", phone: true, id: false },
  { name: "Noor Rahman", bio: "Open Water last spring, 22 dives in. Looking for patient people.", phone: true, id: false },
  { name: "Diego Salazar", bio: "Spearfishing and sailing. Same ocean, different problems.", phone: true, id: true },
  { name: "Freya Lindqvist", bio: "Ski patrol in a past life. Now I climb and complain about humidity.", phone: true, id: true },
  { name: "Omar Sabbagh", bio: "Weekend sailor, weekday cyclist.", phone: true, id: false },
  { name: "Tessa Nguyen", bio: "Trail ultra runner. Shark Valley loop is my long day.", phone: true, id: true },
  { name: "Rafael Duarte", bio: "Boat owner. That is my entire personality now.", phone: true, id: true },
  { name: "Iris Kaplan", bio: "New to freediving, old at swimming. Masters swimmer 20 years.", phone: false, id: false },
  { name: "Sam Whitfield", bio: "Surfing since Andrew. Yes I am that old.", phone: true, id: true },
  { name: "Adaeze Nwosu", bio: "Climber, V6 outside on a good day. Beta hoarder.", phone: true, id: false },
  { name: "Luca Ferrari", bio: "Downwinders and long rides. Anything that goes one direction for a while.", phone: true, id: false },
  { name: "Mina Farouk", bio: "Scuba and MTB. My two hobbies are underwater and covered in mud.", phone: true, id: true },
  { name: "Jesse Alvarado", bio: "Riding since I was nine. Fixing bikes since I was ten.", phone: true, id: false },
  { name: "Clara Bishop", bio: "Sailing instructor. Happy to yell at you affectionately.", phone: true, id: true },
  { name: "Theo Lambert", bio: "Snowboard trips are the only reason I have a savings account.", phone: false, id: false },
  { name: "Rosa Ibarra", bio: "Freediving to 25m. Working on being calmer about it.", phone: true, id: false },
  { name: "Victor Chen", bio: "Wreck diver. If it sank, I want to see it.", phone: true, id: true },
  { name: "Leah Mercer", bio: "Kiting eight years, teaching none of them.", phone: true, id: true },
  { name: "Bruno Tavares", bio: "Spearo. Hogfish specialist, allegedly.", phone: true, id: false },
  { name: "Anouk Visser", bio: "Long distance hiker between contracts.", phone: false, id: false },
  { name: "Ibrahim Toure", bio: "Climbing gym five days a week. Somebody take me outside.", phone: true, id: false },
  { name: "Paloma Rivas", bio: "Sailor and surfer. Two boards, one car, constant tetris.", phone: true, id: true },
] as const;
