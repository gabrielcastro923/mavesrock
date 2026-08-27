import type { PlaceKey } from "./seed-data";

type Skill = "CURIOUS" | "BEGINNER" | "INTERMEDIATE" | "ADVANCED" | "EXPERT";

export type SessionSpec = {
  crew: string;
  title: string;
  /** Days from today, in America/New_York. Negative = already happened. */
  day: number;
  hour: number;
  minute: number;
  durationMins: number;
  place: PlaceKey;
  capacity: number;
  minSkillLevel: Skill;
  costCents: number;
  costNotes?: string;
  gearRequired?: string;
  description: string;
  isTrip?: boolean;
  /** Days from today for the last day of a trip. */
  endDay?: number;
  /** How many people should end up "going". Clamped to capacity. */
  going: number;
  /** How many extra people should land on the waitlist behind them. */
  waitlist?: number;
};

/**
 * 30 upcoming sessions across the next six weeks, plus two in the past with
 * attendance recorded so the vouch flow has something real to work with.
 * Titles are written the way somebody types them into a group chat.
 */
export const SESSIONS: SessionSpec[] = [
  // ---- already happened, checked in, vouchable -----------------------------
  {
    crew: "scuba-palm-beach",
    title: "Blue Heron night dive, in the water by 8:15",
    day: -12, hour: 19, minute: 45, durationMins: 150, place: "blueHeron",
    capacity: 8, minSkillLevel: "INTERMEDIATE", costCents: 0,
    gearRequired: "Primary light + backup, SMB, compass. Full wetsuit, the bridge gets cold at night.",
    description:
      "Slack is at 8:40 so we get in a bit before it. Octopus and squid come out under the trestle. Stay off the seagrass and keep your light out of people's masks.",
    going: 7,
  },
  {
    crew: "mtb-miami",
    title: "Oleta north loops before it got stupid hot",
    day: -6, hour: 6, minute: 45, durationMins: 120, place: "oleta",
    capacity: 10, minSkillLevel: "INTERMEDIATE", costCents: 600, costNotes: "Park entry, exact change is easier",
    gearRequired: "Helmet. Tubeless or bring two tubes, the roots eat sidewalls.",
    description: "Two north loops at a real pace, then whoever wants a third does a third. Regroup at every junction.",
    going: 8,
  },

  // ---- this week -----------------------------------------------------------
  {
    crew: "kitesurfing-miami",
    title: "Crandon, forecast says 18-22 east. Rigging at 4",
    day: 1, hour: 16, minute: 0, durationMins: 180, place: "crandon",
    capacity: 10, minSkillLevel: "INTERMEDIATE", costCents: 900, costNotes: "Parking",
    gearRequired: "Own kit, self-rescue capable. 9m is the call, bring a 7 if you have one.",
    description:
      "Proper east fill for once. Launch is the south end past the marina. If you have never launched here, find me on the grass first and I will walk you through the sandbar.",
    going: 10, waitlist: 3,
  },
  {
    crew: "mtb-miami",
    title: "Oleta night ride, lights on, meet at the hut",
    day: 1, hour: 19, minute: 15, durationMins: 105, place: "oleta",
    capacity: 12, minSkillLevel: "BEGINNER", costCents: 600, costNotes: "Park entry",
    gearRequired: "Bar light and helmet light, both. One light is not enough here.",
    description: "South loops, moderate pace, nobody gets dropped. If your light is under 800 lumens ride mid-pack.",
    going: 6,
  },
  {
    crew: "spearfishing-miami",
    title: "Pompano drop-off, beach entry at first light",
    day: 2, hour: 6, minute: 30, durationMins: 180, place: "pompano",
    capacity: 6, minSkillLevel: "ADVANCED", costCents: 0,
    gearRequired: "Float and flag mandatory. Own gun, own knife, own dive computer.",
    description:
      "Swim out to the second line and work north with the current. Hogfish and mutton on the ledges. This is a long swim in open water with boat traffic — if that sentence gives you pause, come to a reef day first.",
    going: 4,
  },
  {
    crew: "trail-miami",
    title: "Cape Florida sunrise 10k, coffee after",
    day: 2, hour: 6, minute: 0, durationMins: 75, place: "capeFlorida",
    capacity: 20, minSkillLevel: "CURIOUS", costCents: 800, costNotes: "$8 per car, split one",
    description: "Easy conversational pace out to the lighthouse and back along the beach. Genuinely all levels — we regroup twice.",
    going: 11,
  },
  {
    crew: "scuba-palm-beach",
    title: "Early dive at Blue Heron, slack tide 6:40am",
    day: 3, hour: 6, minute: 10, durationMins: 120, place: "blueHeron",
    capacity: 8, minSkillLevel: "BEGINNER", costCents: 0,
    gearRequired: "Own gear or rent in Riviera the night before. SMB. Certification card on you.",
    description:
      "The whole dive is 15 feet deep and it is still the best thing in Florida. In the water by 6:20 at the latest — miss slack and you spend an hour crawling. Two teams of four, buddy checks on the beach.",
    going: 8, waitlist: 4,
  },
  {
    crew: "freediving-miami",
    title: "Line session at the flats — one up one down, no exceptions",
    day: 3, hour: 8, minute: 0, durationMins: 150, place: "matheson",
    capacity: 8, minSkillLevel: "INTERMEDIATE", costCents: 0,
    gearRequired: "Long fins, lanyard, low-volume mask. Bring your own float if you have one.",
    description:
      "Working depth, not records. Strict buddy protocol the whole session and a full 30 second surface watch on every dive. If you have not trained one-up-one-down before, this is not the session to learn it in.",
    going: 6,
  },
  {
    crew: "climbing-miami",
    title: "Gym session Thursday, working on lead",
    day: 3, hour: 19, minute: 0, durationMins: 120, place: "verticalVentures",
    capacity: 8, minSkillLevel: "BEGINNER", costCents: 2500, costNotes: "Day pass, rentals extra",
    gearRequired: "Harness, shoes, belay device. Rentals available on site.",
    description: "Half the group is working toward a lead cert. Bring a rope if you have one. Belay test at the desk if you have not been before.",
    going: 5,
  },
  {
    crew: "sailing-miami",
    title: "Wednesday beer-cans, need two on the rail",
    day: 4, hour: 17, minute: 30, durationMins: 180, place: "regatta",
    capacity: 4, minSkillLevel: "BEGINNER", costCents: 0, costNotes: "Bring something for the cooler",
    gearRequired: "Soft-soled shoes, sunglasses on a strap, a layer for after dark.",
    description:
      "J/105, casual Wednesday series. I need weight on the rail and one person who can grind. You do not need to know anything, you do need to do exactly what you are told during a tack.",
    going: 3,
  },
  {
    crew: "freediving-miami",
    title: "CO2 tables and dry statics, park pavilion",
    day: 5, hour: 18, minute: 0, durationMins: 60, place: "matheson",
    capacity: 14, minSkillLevel: "CURIOUS", costCents: 0,
    gearRequired: "A towel and a watch. That is it.",
    description:
      "Dry training on the grass, no water involved, which makes it the safest possible way to start freediving. Good entry point if you are curious about the crew but not ready for a line session.",
    going: 9,
  },
  {
    crew: "surfing-miami",
    title: "NE swell finally — Haulover, dawn patrol",
    day: 5, hour: 6, minute: 15, durationMins: 120, place: "haulover",
    capacity: 12, minSkillLevel: "BEGINNER", costCents: 700, costNotes: "North lot parking",
    description: "Buoys look real for once. North side of the jetty, chest high on the sets. Get there before the wind swings onshore around 9.",
    going: 7,
  },
  {
    crew: "scuba-miami",
    title: "Neptune Reef, two tanks, leaving Crandon Marina 8am",
    day: 6, hour: 8, minute: 0, durationMins: 240, place: "neptune",
    capacity: 12, minSkillLevel: "INTERMEDIATE", costCents: 9500, costNotes: "Boat split, cash on the dock",
    gearRequired: "Full kit, own computer, SMB. Nitrox if you have it, tanks are on the boat.",
    description:
      "40 to 60 feet over the memorial reef. Easy dive, wild place. Two tanks with a surface interval, back at the dock by noon. Six of us have done it a dozen times so ask questions on the ride out.",
    going: 9,
  },
  {
    crew: "kitesurfing-miami",
    title: "Matheson evening glass-off, light wind foil session",
    day: 6, hour: 17, minute: 0, durationMins: 120, place: "matheson",
    capacity: 8, minSkillLevel: "ADVANCED", costCents: 0,
    gearRequired: "Foil setup and a big kite. This does not work on a twin tip in 10 knots.",
    description: "Thermal fills in around 5 and dies at sunset. Flat water, no crowd, best hour of the week.",
    going: 4,
  },
  {
    crew: "spearfishing-keys",
    title: "Alligator Reef run, 4am departure from the Grove",
    day: 7, hour: 4, minute: 0, durationMins: 600, place: "alligator",
    capacity: 6, minSkillLevel: "ADVANCED", costCents: 12000, costNotes: "Fuel + boat split six ways",
    gearRequired: "Gun, float line, flag, knife, gloves. Cooler and ice — bring your own, not sharing mine.",
    description:
      "Long day. Leaving the Grove at 4, in the water by 7, back at the ramp around 3. Mutton and hogfish on the deeper ledges. Everyone cleans their own fish at the dock, nobody leaves until the boat is rinsed.",
    going: 6,
  },
  {
    crew: "climbing-miami",
    title: "Tampa day trip — Vertical Ventures, van leaves 6am",
    day: 8, hour: 6, minute: 0, durationMins: 720, place: "verticalVentures",
    capacity: 7, minSkillLevel: "INTERMEDIATE", costCents: 4500, costNotes: "Day pass + gas split",
    gearRequired: "Shoes, chalk, harness. I have two spare ropes.",
    description: "Four hours each way for the best pulling in the state, which tells you everything about climbing in Florida. Back by 10pm.",
    going: 5,
  },
  {
    crew: "mtb-miami",
    title: "Virginia Key, slow lap for anyone new to the roots",
    day: 9, hour: 8, minute: 0, durationMins: 90, place: "virginiaKey",
    capacity: 10, minSkillLevel: "CURIOUS", costCents: 0,
    gearRequired: "Helmet, and a bike that has been ridden in the last year.",
    description:
      "Genuinely slow. We stop at every technical feature and I show you the line, then you ride it or walk it, no opinion either way. This is the session to come to if the night ride sounded intimidating.",
    going: 4,
  },
  {
    crew: "surfing-miami",
    title: "Haulover after work, waist high and fun",
    day: 9, hour: 17, minute: 0, durationMins: 105, place: "haulover",
    capacity: 12, minSkillLevel: "CURIOUS", costCents: 700, costNotes: "Parking",
    description: "Small, soft, and nobody is going to drop in on you. Longboards and foamies encouraged.",
    going: 5,
  },
  {
    crew: "trail-miami",
    title: "Shark Valley 15 mile loop. Bring more water than you think",
    day: 10, hour: 6, minute: 30, durationMins: 210, place: "sharkValley",
    capacity: 12, minSkillLevel: "INTERMEDIATE", costCents: 3000, costNotes: "Park entry per car",
    gearRequired: "Two litres minimum, electrolytes, hat. There is no shade and no water on the loop.",
    description:
      "Flat, paved, and much harder than that sounds because of the sun. Alligators sit on the path — go around them, they do not care about you. Turnaround at the tower.",
    going: 6,
  },
  {
    crew: "sailing-miami",
    title: "Day sail to Boca Chita, back before dark",
    day: 11, hour: 9, minute: 0, durationMins: 480, place: "bocaChita",
    capacity: 6, minSkillLevel: "CURIOUS", costCents: 2000, costNotes: "Food and fuel kitty",
    gearRequired: "Hat, sunscreen, a jacket for the sail home. No hard soles.",
    description:
      "Three hours down on a beam reach if the forecast holds, lunch inside the harbour wall, back up before the sea breeze dies. No experience needed, I will teach you to trim on the way.",
    going: 4,
  },

  // ---- weeks three to six --------------------------------------------------
  {
    crew: "scuba-palm-beach",
    title: "Blue Heron macro hunt — bring a light, seahorse season",
    day: 12, hour: 7, minute: 20, durationMins: 120, place: "blueHeron",
    capacity: 8, minSkillLevel: "BEGINNER", costCents: 0,
    gearRequired: "Light, and a camera if you shoot. Pointer stick if you have one.",
    description: "Slow, shallow, 90 minutes of staring at one square metre of rubble. Frogfish and seahorses if we are lucky. Bring patience.",
    going: 6,
  },
  {
    crew: "spearfishing-miami",
    title: "Hogfish hunt, second reef line off Pompano",
    day: 13, hour: 7, minute: 0, durationMins: 210, place: "pompano",
    capacity: 6, minSkillLevel: "INTERMEDIATE", costCents: 0,
    gearRequired: "Float and flag, gun, gloves. Fishing licence — check yours is current.",
    description: "Working the ledges in 20 to 35 feet. Slower and shallower than the drop-off day, good if you are building toward that.",
    going: 3,
  },
  {
    crew: "scuba-miami",
    title: "Wreck of the Almirante — advanced only, 90ft",
    day: 15, hour: 8, minute: 30, durationMins: 300, place: "neptune",
    capacity: 8, minSkillLevel: "ADVANCED", costCents: 11000, costNotes: "Boat split",
    gearRequired: "Redundant air, computer, SMB and reel. Nitrox strongly recommended.",
    description:
      "90 feet to the sand, current can run. Deep certification and a hundred logged dives or this is not the day. No penetration, we stay outside the structure.",
    going: 5,
  },
  {
    crew: "kitesurfing-miami",
    title: "Downwinder Crandon to Matheson, need a shuttle driver",
    day: 16, hour: 14, minute: 0, durationMins: 180, place: "crandon",
    capacity: 8, minSkillLevel: "ADVANCED", costCents: 0, costNotes: "Buy the shuttle driver lunch",
    gearRequired: "Kit you can self-rescue with, phone in a dry bag, and a plan for getting back to your car.",
    description:
      "One-way run down the bay. You need to be able to ride upwind, self-land and self-rescue — there is no chase boat. Somebody please volunteer to drive the shuttle, I did it last time.",
    going: 5,
  },
  {
    crew: "trail-miami",
    title: "Easy social 5 miles at Virginia Key",
    day: 16, hour: 7, minute: 0, durationMins: 60, place: "virginiaKey",
    capacity: 16, minSkillLevel: "CURIOUS", costCents: 0,
    description: "Slowest possible pace. Bring a dog, bring a friend, bring a stroller. Coffee at the beach after.",
    going: 2,
  },
  {
    crew: "freediving-miami",
    title: "Alligator Reef freedive day, boat split 6 ways",
    day: 17, hour: 6, minute: 0, durationMins: 480, place: "alligator",
    capacity: 6, minSkillLevel: "INTERMEDIATE", costCents: 11000, costNotes: "Boat and fuel, six ways",
    gearRequired: "Long fins, lanyard, float and flag. Wetsuit — eight hours in the water is cold even here.",
    description: "Reef and ledges in 20 to 60 feet, drifting with the current. One up one down all day, no matter how shallow.",
    going: 5,
  },
  {
    crew: "mtb-miami",
    title: "Oleta night ride, full moon",
    day: 20, hour: 20, minute: 0, durationMins: 120, place: "oleta",
    capacity: 12, minSkillLevel: "INTERMEDIATE", costCents: 600, costNotes: "Park entry",
    gearRequired: "Two lights minimum. Spare battery if your light is old.",
    description: "North loops under a full moon, which does nothing for visibility but feels excellent. Real pace, regroup at junctions.",
    going: 7,
  },
  {
    crew: "sailing-miami",
    title: "Crew needed — delivery to Key Largo, all day",
    day: 22, hour: 7, minute: 0, durationMins: 540, place: "regatta",
    capacity: 3, minSkillLevel: "INTERMEDIATE", costCents: 0, costNotes: "I feed you",
    gearRequired: "Foulies if you own them. Long day in the sun otherwise.",
    description:
      "Moving the boat down for a haul-out. Nine hours, probably motor-sailing half of it. Need people who can hold a course and not get bored. You get a ride back in the truck.",
    going: 1,
  },
  {
    crew: "spearfishing-keys",
    title: "Islamorada, leaving 3:30am, sleep in the truck",
    day: 25, hour: 3, minute: 30, durationMins: 660, place: "alligator",
    capacity: 6, minSkillLevel: "ADVANCED", costCents: 13000, costNotes: "Boat, fuel, ice",
    gearRequired: "Everything. There is no shop open at 3:30am.",
    description: "Same run as always, earlier, because the wind is supposed to fill by noon. If you are not in the lot at 3:30 we leave without you. This has happened.",
    going: 2,
  },
  {
    crew: "trail-miami",
    title: "Cape Florida beach run + swim, sunrise",
    day: 33, hour: 6, minute: 0, durationMins: 90, place: "capeFlorida",
    capacity: 16, minSkillLevel: "CURIOUS", costCents: 800, costNotes: "Per car",
    description: "Four miles on the sand then straight into the water. The swim is the point, the run is the excuse.",
    going: 4,
  },

  // ---- trips ---------------------------------------------------------------
  {
    crew: "surfing-miami",
    title: "El Salvador — Punta Roca, 8 days in September",
    day: 24, hour: 8, minute: 0, durationMins: 480, place: "puntaRoca", endDay: 31,
    capacity: 8, minSkillLevel: "ADVANCED", costCents: 145000,
    costNotes: "Lodging + shuttles + boat days. Flights are on you.",
    gearRequired: "Two boards if you can, booties for the rock, and a good first aid kit.",
    description:
      "Eight days on a right-hand point that breaks over rock and goes forever. Long paddle, heavy locals, worth every minute. This is not a learning trip — if you are not comfortable in overhead water on a reef, come on the next one instead. Beds are in a house five minutes from the point, two per room.",
    isTrip: true, going: 8, waitlist: 2,
  },
  {
    crew: "snow-miami",
    title: "Canmore — sled dogs and backcountry, 5 days in Feb",
    day: 38, hour: 10, minute: 0, durationMins: 480, place: "canmore", endDay: 42,
    capacity: 10, minSkillLevel: "BEGINNER", costCents: 210000,
    costNotes: "Cabin, guide days, sled day and the truck. Flights and lift tickets separate.",
    gearRequired: "Avy gear for the backcountry days — beacon, shovel, probe. Rentals in Canmore if you do not own it.",
    description:
      "Two resort days, two guided backcountry days and a full day running dog teams out of the Spray Valley. You do not need to be an expert skier, you do need to be able to get down a blue in variable snow without hating your life. The backcountry days have a mandatory beacon drill the night before.",
    isTrip: true, going: 6,
  },
];
