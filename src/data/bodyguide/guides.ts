import { GUIDE_BACK } from './places';
import type {
  BodyGuide,
  MuscleGuide,
  MusclePlaceKey,
  OrganGuide,
  OrganPlaceKey,
  PainGuide,
  PainPlaceKey,
  PlaceKey,
} from './types';

/**
 * All 18 muscle guides (verbatim prose, exercise IDs, stretches, and caveats).
 */
export const MUS: Readonly<Record<MusclePlaceKey, MuscleGuide>> = {
  m_neck: {
    key: "m_neck",
    g: "m",
    w: "They hold, turn and tilt your head. Weak ones tire fast, and by evening your neck is stone.",
    ex: ["001", "002", "005", "030"],
    st: [
      "Side stretch",
      "Sit tall, bring one ear to its shoulder, breathe for 20 seconds. Then the other side.",
    ],
    no: [
      ["Fast circles", "Slow turns are enough."],
      ["Sit-ups with hands pulling", "Your neck pays for your abs."],
      ["Heavy weight", "Your own hand is enough resistance here."],
    ],
    p: "neck",
    src: ["flex", "adult"],
  },
  m_traps: {
    key: "m_traps",
    g: "m",
    w: "One big kite from your skull to the middle of your back. The top lifts your shoulders, the middle and bottom keep you from slouching.",
    ex: ["005", "030", "028", "025", "032", "020"],
    st: [
      "Hug yourself",
      "Hands on opposite shoulders, round your upper back, 20 seconds.",
    ],
    no: [
      ["Rolling your shoulders in a shrug", "Straight up, straight down."],
      ["Only training the top", "Rows do the other two thirds."],
      ["Shrugging at your desk", "Drop your shoulders. Yes, now."],
    ],
    p: "upback",
    src: ["flex", "adult"],
  },
  m_shoulders: {
    key: "m_shoulders",
    g: "m",
    w: "It lifts your arm to the front, the side and the back. Each direction needs its own exercise.",
    ex: ["018", "033", "032", "037", "020", "019", "035", "077"],
    st: [
      "Arm across",
      "Pull one straight arm across your chest with the other, 20 seconds.",
    ],
    no: [
      ["Swinging the weight", "Take half of it and go slower."],
      [
        "Lifting above your shoulders on side raises",
        "Shoulder height is enough.",
      ],
      [
        "Skipping the back part",
        "Two pulls for every push keeps the joint happy.",
      ],
    ],
    p: "shoulder",
    src: ["flex", "adult"],
  },
  m_chest: {
    key: "m_chest",
    g: "m",
    w: "It pushes things away from you and brings your arms together in front.",
    ex: ["077", "075", "055", "080", "056", "042", "048", "054"],
    st: [
      "Doorway stretch",
      "Forearm on the door frame, step through, 20 seconds each side.",
    ],
    no: [
      [
        "Elbows straight out to the sides",
        "Keep them about 45 degrees from your body.",
      ],
      ["Bouncing the bar off your ribs", "Lower it like it is made of glass."],
      ["Chest every day, back never", "That is how you get round shoulders."],
    ],
    p: "chest",
    src: ["flex", "adult"],
  },
  m_biceps: {
    key: "m_biceps",
    g: "m",
    w: "It bends your elbow and turns your palm up. Every pull for your back trains it too.",
    ex: ["224", "227", "220", "261", "211", "239", "095"],
    st: [
      "Wall stretch",
      "Palm on a wall behind you, arm straight, turn away, 20 seconds.",
    ],
    no: [
      ["Swinging your back", "Stand against a wall and try again."],
      ["Dropping the weight", "The slow way down builds just as much."],
      ["Curls five days a week", "It needs rest days to grow."],
    ],
    p: "elbow",
    src: ["flex", "adult"],
  },
  m_triceps: {
    key: "m_triceps",
    g: "m",
    w: "It straightens your elbow. Want bigger arms? Start here, not with curls.",
    ex: ["188", "162", "202", "204", "192", "206", "199", "180"],
    st: [
      "Behind the head",
      "Hand between your shoulder blades, pull the elbow gently, 20 seconds.",
    ],
    no: [
      ["Elbows flying out", "Keep them still, only the forearm moves."],
      ["Deep bench dips", "90 degrees at the elbow is low enough."],
      ["Going heavy on day one", "Elbow tendons get used to it slowly."],
    ],
    p: "elbow",
    src: ["flex", "adult"],
  },
  m_forearms: {
    key: "m_forearms",
    g: "m",
    w: "They bend your wrist, turn your hand and close your fingers. Grip starts here.",
    ex: ["257", "251", "227", "241", "087", "005"],
    st: [
      "Wrist stretch",
      "Arm straight, pull the fingers back, then down. 20 seconds each.",
    ],
    no: [
      [
        "Straps for everything",
        "Let your grip work at least on the light sets.",
      ],
      ["Fast wrist flicks", "Slow, small moves."],
      ["Training through elbow pain", "That is how tennis elbow starts."],
    ],
    p: "elbow",
    src: ["flex", "adult"],
  },
  m_abs: {
    key: "m_abs",
    g: "m",
    w: "It bends you forward and keeps your spine steady when you lift. Crunches make it stronger. Food decides if you see it.",
    ex: ["291", "287", "021", "296", "284", "027", "286"],
    st: [
      "Cobra",
      "Face down, push your chest up on your hands, hips stay on the floor, 15 seconds.",
    ],
    no: [
      ["Pulling your head", "Hands beside it, never behind it."],
      ["A hundred fast crunches", "Twelve slow ones beat them."],
      ["Crunches to lose belly fat", "You cannot choose where fat goes from."],
    ],
    p: "belly",
    src: ["flex", "adult"],
  },
  m_obliques: {
    key: "m_obliques",
    g: "m",
    w: "They turn your body, bend it sideways and hold you steady when you carry a bag in one hand.",
    ex: ["113", "284", "289", "208", "294", "293"],
    st: [
      "Side reach",
      "Stand, one arm over your head, lean to the other side, 20 seconds.",
    ],
    no: [
      [
        "Weights in both hands on side bends",
        "They cancel each other. Use one.",
      ],
      ["Fast twisting with weight", "Slow turns only."],
      ["Holding your breath", "Breathe out on the hard part."],
    ],
    p: "back",
    src: ["flex", "adult"],
  },
  m_lats: {
    key: "m_lats",
    g: "m",
    w: "It pulls your arms down and back. Pull-ups, rows, climbing over a fence.",
    ex: ["087", "086", "098", "095", "025", "026", "092"],
    st: [
      "Door hang",
      "Hold a door frame, sit back, feel your side open, 20 seconds.",
    ],
    no: [
      ["Pulling behind your neck", "Bring the bar to your chest."],
      ["Pulling with your hands", "Think about your elbows going down."],
      ["Rows with a round back", "Flat back or less weight."],
    ],
    p: "upback",
    src: ["flex", "adult"],
  },
  m_lowback: {
    key: "m_lowback",
    g: "m",
    w: "They straighten you up and keep you straight. Strong ones make every bag, child and box lighter.",
    ex: ["105", "109", "104", "107", "103", "099", "101"],
    st: [
      "Child pose",
      "Sit on your heels, arms forward, forehead down, 30 seconds.",
    ],
    no: [
      ["Round back under weight", "If it bends, the weight is too big."],
      ["Leaning far back at the top", "Stand tall and stop there."],
      [
        "Training it with fresh pain",
        "First calm it down, then make it strong.",
      ],
    ],
    p: "back",
    src: ["flex", "adult"],
  },
  m_glutes: {
    key: "m_glutes",
    g: "m",
    w: "It pushes you up and forward. When it is lazy, your lower back and knees do its job.",
    ex: ["109", "129", "137", "130", "152", "107", "112", "156"],
    st: [
      "Figure four",
      "On your back, ankle on the other knee, pull the leg to you, 20 seconds.",
    ],
    no: [
      ["Bending your lower back at the top", "Squeeze the bum, ribs down."],
      ["Half squats", "Go as deep as your knees feel good."],
      ["Knees falling in", "Push them out over your toes."],
    ],
    p: "hip",
    src: ["flex", "adult"],
  },
  m_hipflex: {
    key: "m_hipflex",
    g: "m",
    w: "They lift your knee. Every step, every stair, every kick. Sitting keeps them short all day.",
    ex: ["021", "287", "296", "284", "115", "137"],
    st: [
      "Kneeling stretch",
      "One knee on the floor, other foot in front, push the hips forward, 30 seconds each side. This one matters more than the exercises.",
    ],
    no: [
      [
        "Leg raises with a hollow back",
        "Press your lower back into the floor.",
      ],
      ["Eight hours in a chair", "Stand up every half an hour."],
      ["Stretching by leaning back", "Tuck your hips under instead."],
    ],
    p: "hip",
    src: ["flex", "adult"],
  },
  m_quads: {
    key: "m_quads",
    g: "m",
    w: "They straighten your knee. Strong quads are the best thing you can do for old knees.",
    ex: ["155", "130", "115", "129", "121", "137", "122", "127", "142"],
    st: [
      "Heel to bum",
      "Stand, hold one foot behind you, knees together, 20 seconds.",
    ],
    no: [
      ["Knees falling in", "Send them the same way as your toes."],
      ["Heels coming up", "Sit back more, or go less deep."],
      ["Locking your knees on leg press", "Keep them a little soft."],
    ],
    p: "knee",
    src: ["flex", "adult"],
  },
  m_hams: {
    key: "m_hams",
    g: "m",
    w: "They bend your knee and pull your leg back. They are also the brakes when you run.",
    ex: ["109", "111", "116", "107", "118", "117", "119", "120"],
    st: [
      "Straight leg reach",
      "Heel on a chair, back straight, lean forward, 20 seconds.",
    ],
    no: [
      ["Sprinting cold", "Five minutes of easy running first."],
      [
        "Only training the front of your legs",
        "One exercise for the back for every one for the front.",
      ],
      ["Round back on deadlifts", "Hips go back, back stays flat."],
    ],
    p: "thigh",
    src: ["flex", "adult"],
  },
  m_adductors: {
    key: "m_adductors",
    g: "m",
    w: "They pull your legs together and keep you steady on one leg.",
    ex: ["152", "115", "160", "157", "135"],
    st: ["Butterfly", "Sit, soles together, let your knees sink, 30 seconds."],
    no: [
      ["Going wide on day one", "A bit wider each week."],
      ["Bouncing in the stretch", "Just hold it."],
      ["Skipping it before football", "A few side lunges are enough."],
    ],
    p: "thigh",
    src: ["flex", "adult"],
  },
  m_calves: {
    key: "m_calves",
    g: "m",
    w: "They push you off the ground. They work all day already, so give them slow, full moves.",
    ex: ["274", "275", "276", "270"],
    st: [
      "Wall stretch",
      "Hands on a wall, one leg back, heel down, 20 seconds. Then bend the knee a little for the deeper one.",
    ],
    no: [
      ["Bouncing", "Two seconds up, two seconds down."],
      ["Half the way", "Heel below the step, then all the way up."],
      ["Jumping into running after months off", "Add a little every week."],
    ],
    p: "calf",
    src: ["flex", "adult"],
  },
  m_shins: {
    key: "m_shins",
    g: "m",
    w: "They lift your foot and slow it down when you land. Runners who skip them meet shin splints.",
    ex: ["280", "270"],
    st: [
      "Kneel on your feet",
      "Tops of your feet on the floor, sit back gently, 15 seconds.",
    ],
    no: [
      ["Hard surfaces every day", "Mix in grass or a track."],
      ["Old running shoes", "They stop softening the hit."],
      ["Running through shin pain", "Two weeks off beat two months off."],
    ],
    p: "calf",
    src: ["flex", "adult"],
  },
};

/**
 * All 23 organ guides (verbatim prose, risk factors, care steps, warning signs, and citations).
 */
export const ORG: Readonly<Record<OrganPlaceKey, OrganGuide>> = {
  o_brain: {
    key: "o_brain",
    g: "o",
    w: "It runs everything, day and night. It cannot feel pain itself, so a headache comes from what is around it.",
    h: [
      [
        "Hits to the head",
        "Bikes, scooters, football. A concussion counts even if you did not pass out.",
      ],
      [
        "High blood pressure",
        "One of the roads to a stroke, and you feel nothing.",
      ],
      ["Months of bad sleep", "Your focus and mood go first."],
    ],
    c: [
      ["Sleep 7 to 9 hours", "Same time every day, also on Sunday."],
      ["Move", "150 minutes a week, brisk walking counts."],
      ["Check your blood pressure", "It takes two minutes at a pharmacy."],
      ["Wear the helmet", "It is ugly. It works."],
    ],
    r: "Face dropped on one side, cannot lift both arms, speech is slurred. Even if it went away. Or a sudden, extremely painful headache, a seizure, confusion.",
    y: "Headache with vision problems or vomiting, or one that gets worse when you cough or bend down.",
    v: "You get headaches regularly, or treating them yourself does not help.",
    src: ["stroke", "head", "concuss", "sleep"],
    p: "head",
  },
  o_eyes: {
    key: "o_eyes",
    g: "o",
    w: "They catch light, the optic nerve carries it, and your brain makes the picture.",
    h: [
      [
        "Smoking",
        "Raises the risk of cataracts and can harm the optic nerve.",
      ],
      ["Sun", "Without glasses, also on cloudy days."],
      ["Diabetes nobody checks", "It quietly damages the back of the eye."],
    ],
    c: [
      [
        "20-20-20",
        "Every 20 minutes look at something 20 feet (6 metres) away for 20 seconds.",
      ],
      [
        "Sunglasses with full UV protection",
        "Look for 99 to 100% UVA and UVB.",
      ],
      ["Eye exam", "Many eye diseases have no signs early on."],
      ["Clean hands before contact lenses", "Every single time."],
    ],
    r: "You suddenly cannot see with one or both eyes, or you get sudden, severe eye pain.",
    y: "Flashing lights, a dark shadow moving over your view, double vision, or a red and painful eye.",
    v: "Reading, TV or faces are getting harder to see. An optician can check it.",
    src: ["nei", "vision"],
    p: "head",
  },
  o_teeth: {
    key: "o_teeth",
    g: "o",
    w: "They start digestion, and healthy gums keep them in place.",
    h: [
      [
        "Sugar, all day long",
        "Small sips and snacks are worse than one dessert.",
      ],
      ["Skipping the evening brush", "That is the important one."],
      ["Ignoring blood", "Bleeding gums are an early sign of gum disease."],
    ],
    c: [
      ["Twice a day, 2 minutes", "Fluoride toothpaste, at least 1,350 ppm."],
      ["Clean between your teeth", "The brush does not get in there."],
      ["Small brush head", "It reaches the back ones."],
      ["See a dentist before it hurts", "It is always cheaper."],
    ],
    y: "Very sore, swollen gums, teeth getting loose, ulcers or red patches, or a lump in your mouth or on your lip.",
    yt: "See a dentist fast if",
    v: "Your gums bleed when you brush, they are painful, or your breath is bad for no reason.",
    vt: "Book a dentist if",
    src: ["teeth", "gum"],
    p: "jaw",
  },
  o_tonsils: {
    key: "o_tonsils",
    g: "o",
    w: "They catch germs that come in through your mouth. When they get infected themselves, it hurts to swallow.",
    h: [
      ["Colds and flu", "Most sore tonsils start there."],
      [
        "Shared cups and close coughing",
        "The infections travel, the tonsils do not.",
      ],
    ],
    c: [
      ["Rest and cool drinks", "It usually gets better in a few days."],
      [
        "Warm salt water",
        "Half a teaspoon in a glass, gargle, spit it out. Not for small children.",
      ],
      ["Wash your hands", "After coughing and sneezing."],
    ],
    r: "You cannot swallow, speak or breathe well, cannot open your mouth, or a bad sore throat quickly gets worse.",
    y: "Spots of pus on your tonsils, or it is too painful to eat or drink.",
    v: "It is not gone within a week, or it keeps coming back.",
    src: ["tonsil"],
    p: "neck",
  },
  o_thyroid: {
    key: "o_thyroid",
    g: "o",
    w: "It makes hormones that tell your body how fast to run. Too few and you slow down. Too many and you race.",
    h: [
      ["Your own immune system", "It can attack the gland by mistake."],
      [
        "Waiting for years",
        "The signs are easy to blame on age, stress or winter.",
      ],
    ],
    c: [
      [
        "Know the slow signs",
        "Very tired, always cold, gaining weight, dry skin, low mood.",
      ],
      [
        "Know the fast signs",
        "Nervous, shaky, hot, racing heart, losing weight, bad sleep.",
      ],
      [
        "Ask for a blood test",
        "That is how it is found. You cannot train a thyroid.",
      ],
    ],
    v: "A few of these signs fit you, or your neck looks swollen at the front.",
    src: ["thyr", "thyro"],
    p: "neck",
  },
  o_heart: {
    key: "o_heart",
    g: "o",
    w: "A pump the size of your fist. It is a muscle, so it gets stronger when you use it.",
    h: [
      ["Smoking", ""],
      ["High blood pressure and cholesterol", "You feel neither of them."],
      ["A lot of alcohol, often", ""],
      ["No movement at all", "The heart is a muscle too."],
    ],
    c: [
      [
        "150 minutes a week",
        "Fast walking, bike, dancing. Or 75 minutes of something hard.",
      ],
      [
        "Strength twice a week",
        "All the big muscles. They are in the Muscles tab.",
      ],
      [
        "Salt under 6 g a day",
        "About one level teaspoon, and most of it is already in the food you buy.",
      ],
      ["Know your blood pressure", "Especially after 40."],
    ],
    r: "Chest pain or pressure that does not go away, pain that spreads to your arm, neck, jaw or back, or you sweat, feel sick or cannot breathe well. While you wait, sit down and rest. Aspirin 300 mg, if you have it and are not allergic.",
    v: "Chest pain comes and goes, or went away and still worries you.",
    src: ["hattack", "chest", "chd", "adult", "salt"],
    p: "chest",
  },
  o_vessels: {
    key: "o_vessels",
    g: "o",
    w: "They carry blood from your heart to every corner. Healthy ones are soft. High pressure and smoke make them stiff and narrow.",
    h: [
      ["High blood pressure", "Usually no signs at all."],
      ["Smoking", ""],
      ["Too much salt", "More than 6 g a day."],
    ],
    c: [
      [
        "Measure it",
        "Many pharmacies do it free after 40. It is the only way to know.",
      ],
      ["Move every day", "Walking to work counts."],
      ["Less ready-made food", "That is where most of the salt hides."],
    ],
    r: "Chest pain that does not go away, or the signs of a stroke: a dropped face, a weak arm, slurred speech.",
    y: "Headaches or blurred vision often. Or one leg is swollen, throbbing and changed colour, it can be a blood clot.",
    v: "You are over 40 and do not know your blood pressure.",
    src: ["bp", "salt", "stroke", "dvt"],
    p: "chest",
  },
  o_lungs: {
    key: "o_lungs",
    g: "o",
    w: "They swap used air for fresh oxygen, breath after breath.",
    h: [
      ["Smoking", "Nothing else comes close."],
      ["Dust and fumes at work", "Wear the mask they gave you."],
      ["A cough you got used to", "Three weeks is the limit."],
    ],
    c: [
      ["Quit smoking", "The best thing you can do here, at any age."],
      [
        "Get out of breath on purpose",
        "Stairs, bike, football, a few times a week.",
      ],
      ["Air the room", "Especially when you cook or paint."],
    ],
    r: "You struggle to breathe, cannot get words out, your lips turn blue or grey, or your chest is tight or heavy.",
    y: "You cough up blood.",
    v: "You cough for 3 weeks or more, you get out of breath from easy things, or chest infections keep coming back.",
    src: ["copd", "lung"],
    p: "chest",
  },
  o_diaphragm: {
    key: "o_diaphragm",
    g: "o",
    w: "It moves down and your lungs fill. It moves up and they empty. When it twitches, you hiccup.",
    h: [
      ["Eating very fast", ""],
      ["Fizzy drinks and alcohol", "Classic hiccup starters."],
      [
        "Shallow breathing all day",
        "Your shoulders do its job and get stiff.",
      ],
    ],
    c: [
      [
        "Belly breathing",
        "Hand on your belly. Breathe in, the hand goes up. 5 slow breaths.",
      ],
      [
        "Stop hiccups",
        "Sip ice-cold water, hold your breath for a moment, or pull your knees to your chest. Nothing works for everyone.",
      ],
    ],
    r: "You are struggling to breathe.",
    v: "Hiccups last longer than 48 hours or come back very often.",
    src: ["hicc"],
    p: "chest",
  },
  o_gullet: {
    key: "o_gullet",
    g: "o",
    w: "A soft tube from your throat to your stomach. When acid comes back up, it burns.",
    h: [
      ["Eating right before bed", ""],
      [
        "Coffee, alcohol, chocolate, fatty or spicy food",
        "Find your own trigger, you do not need to drop all of them.",
      ],
      ["Tight belts and smoking", ""],
    ],
    c: [
      ["Stop eating 3 to 4 hours before bed", ""],
      [
        "Raise the head of your bed",
        "10 to 20 cm, with wood or books under the legs. More pillows do not do it.",
      ],
      ["Smaller meals", ""],
    ],
    r: "Chest pain that does not go away or spreads. Do not guess if it is heartburn.",
    y: "It is difficult to swallow, or there is blood in your vomit.",
    v: "You have heartburn most days, food gets stuck, or you lose weight for no reason.",
    src: ["burn", "indig", "chest"],
    p: "chest",
  },
  o_stomach: {
    key: "o_stomach",
    g: "o",
    w: "It mixes your food with acid and lets it out in small portions.",
    h: [
      [
        "Ibuprofen and similar painkillers",
        "Taken for a long time or in high doses, they can cause ulcers.",
      ],
      [
        "A germ called H. pylori",
        "The other big reason. Doctors can test for it.",
      ],
      ["Smoking, alcohol, stress meals", "They make indigestion worse."],
    ],
    c: [
      [
        "Do not live on painkillers",
        "Ask a pharmacist what is safe for your stomach.",
      ],
      ["Slow down", "Smaller meals, not right before bed."],
      ["Notice patterns", "Write down what you ate when it hurts."],
    ],
    r: "You vomit blood or something like ground coffee, your poo is black and sticky, or the pain is sudden and severe.",
    y: "Pain gets worse, you feel full after a few bites, or you lose weight without trying.",
    v: "Indigestion does not go away or the pain keeps coming back.",
    src: ["ulcer", "indig", "belly"],
    p: "belly",
  },
  o_liver: {
    key: "o_liver",
    g: "o",
    w: "It cleans your blood, stores energy and makes the juice that breaks down fat.",
    h: [
      ["Alcohol", ""],
      [
        "A lot of extra weight",
        "It can fill your liver with fat, no alcohol needed.",
      ],
      ["Hepatitis", "A virus. For some types there is a vaccine."],
    ],
    c: [
      [
        "14 units a week at most",
        "That is 6 pints of beer or 10 small glasses of wine, spread over 3 days or more.",
      ],
      ["Have dry days", "Several every week."],
      ["Walk it off", "Losing extra weight takes the load off your liver."],
      ["No detox teas", "It already is the detox."],
    ],
    r: "Yellow skin or eyes together with strong belly pain or fever.",
    y: "Your skin or the whites of your eyes look yellow.",
    v: "You feel sick, itchy or tired for weeks, or you drink a lot and want to know. Early on there are usually no signs.",
    src: ["liver", "alc", "gall"],
    p: "belly",
  },
  o_gall: {
    key: "o_gall",
    g: "o",
    w: "It stores bile from your liver and lets it out when you eat fat. Small stones can form inside. Most people never notice them.",
    h: [
      ["Extra weight", "Raises the chance of stones."],
      ["A stone stuck in the exit", "Then it hurts for real."],
    ],
    c: [
      ["Keep a healthy weight", ""],
      [
        "Know the pain",
        "Upper belly, on the right or in the middle, longer than half an hour.",
      ],
      [
        "You can live without it",
        "If it causes trouble, it is often taken out.",
      ],
    ],
    r: "Sudden, severe belly pain, pain that goes to your back with vomiting, fever, or yellow skin or eyes.",
    y: "Belly pain lasts longer than 30 minutes.",
    src: ["gall"],
    p: "belly",
  },
  o_pancreas: {
    key: "o_pancreas",
    g: "o",
    w: "It does two jobs. It breaks down food, and it makes insulin, the key that lets sugar into your cells.",
    h: [
      ["A lot of alcohol", "One of the main reasons it gets inflamed."],
      ["Gallstones", "The other one."],
      ["Extra weight and no movement", "The road to type 2 diabetes."],
    ],
    c: [
      ["Walk", "Your muscles use up sugar when they work."],
      ["Keep a healthy weight", ""],
      ["Get your sugar checked", "Type 2 diabetes often has no clear signs."],
    ],
    r: "Sudden, severe belly pain that spreads to your back, a fast heartbeat or trouble breathing.",
    y: "Strong belly pain that does not go away, or belly pain with fever.",
    v: "You are always thirsty, pee a lot, feel very tired, lose weight without trying, or cuts heal slowly.",
    src: ["pancr", "t2"],
    p: "belly",
  },
  o_spleen: {
    key: "o_spleen",
    g: "o",
    w: "It cleans old blood cells and helps you fight germs. You can live without it, the liver takes over a lot.",
    h: [
      [
        "A hard hit to the left side",
        "Bike handlebars, football, a car crash.",
      ],
      ["Some infections", "They make it bigger and easier to tear."],
    ],
    c: [
      [
        "Take left-side hits seriously",
        "It can tear straight away, or weeks later.",
      ],
      [
        "No contact sport with a swollen spleen",
        "Your doctor tells you when it is safe.",
      ],
      [
        "No spleen? Keep your vaccines up to date",
        "You catch infections more easily.",
      ],
    ],
    r: "After a hit: pain behind your left ribs, dizziness and a fast heartbeat.",
    v: "You feel full fast, or have a dull pain behind your left ribs.",
    src: ["spleen"],
    p: "belly",
  },
  o_kidneys: {
    key: "o_kidneys",
    g: "o",
    w: "They filter your blood, keep the water and salt you need and turn the rest into pee.",
    h: [
      ["High blood pressure and diabetes", "The two big ones."],
      ["Painkillers like ibuprofen for months", ""],
      ["Not drinking", "Stones love it."],
    ],
    c: [
      [
        "Look at your pee",
        "Pale yellow is right. That is about 6 to 8 glasses a day.",
      ],
      [
        "Had a stone before?",
        "Then 2.5 to 3 litres a day, with a bit of lemon juice.",
      ],
      ["Check your blood pressure", "It protects your kidneys too."],
    ],
    y: "Severe pain in your side or back, or that pain with fever or shivering.",
    v: "Swollen ankles, tired for weeks, blood in your pee. Early kidney disease has no signs, a blood and urine test finds it.",
    src: ["stone", "ckd", "water"],
    p: "back",
  },
  o_adrenals: {
    key: "o_adrenals",
    g: "o",
    w: "They make adrenaline for emergencies, cortisol for hard days, and a hormone that keeps your salt and blood pressure right.",
    h: [
      [
        "Your own immune system",
        "In Addison’s disease it damages the glands. It is rare.",
      ],
      [
        "Stopping steroid tablets suddenly",
        "Never do it without your doctor.",
      ],
    ],
    c: [
      ["Sleep and rest", "The real answer to stress."],
      [
        "Skip “adrenal fatigue” pills",
        "If you are tired all the time, ask for real tests.",
      ],
      ["On steroid medicine?", "Carry the emergency card with you."],
    ],
    r: "You have Addison’s disease and suddenly get much worse: very dizzy, severe belly pain, fast heartbeat.",
    v: "Very tired for a long time, losing weight and appetite, and patches of your skin get darker.",
    src: ["addis"],
    p: "back",
  },
  o_smallbowel: {
    key: "o_smallbowel",
    g: "o",
    w: "It takes the good stuff out of your food and passes it into your blood.",
    h: [
      [
        "Gluten, if you have coeliac disease",
        "Your body then attacks its own bowel. Wheat, barley and rye.",
      ],
      ["Guessing", "Cutting out gluten before a test can hide the answer."],
    ],
    c: [
      ["Eat plants of all colours", "Beans, oats, nuts, fruit."],
      ["Keep a food diary", "Two weeks show more than any app."],
      [
        "Ask for the coeliac test",
        "It starts with a blood test, and you must still be eating gluten.",
      ],
    ],
    r: "Sudden, severe belly pain, or you cannot poo or fart at all.",
    y: "Diarrhoea or vomiting does not stop after a few days, or there is blood in your poo.",
    v: "You are often bloated, have diarrhoea or a stomach ache after bread or pasta.",
    src: ["coel", "belly"],
    p: "belly",
  },
  o_largebowel: {
    key: "o_largebowel",
    g: "o",
    w: "It takes the water out of what is left, feeds billions of friendly bacteria and gets rid of the rest.",
    h: [
      [
        "Too little fibre",
        "Most adults get only two thirds of what they need.",
      ],
      ["Holding it in", "Go when you feel it."],
      ["Sitting all day", "A daily walk really helps."],
    ],
    c: [
      ["30 g of fibre", "Oats, beans, wholemeal bread, fruit with the skin."],
      ["Drink enough", "Fibre needs water."],
      ["Feet on a low stool", "Knees above hips. Sounds silly, works."],
      ["Look before you flush", "It is the cheapest health check there is."],
    ],
    r: "Bleeding that does not stop, or a lot of blood or big clots.",
    y: "Your poo is black or dark red, or you have bloody diarrhoea.",
    v: "Your poo changed and stays changed, there is blood, a lump, or you lose weight without trying. Doctors hear this every day.",
    src: ["bowel", "fibre", "constip"],
    p: "belly",
  },
  o_appendix: {
    key: "o_appendix",
    g: "o",
    w: "A small dead-end tube. Nobody knows exactly what it is for, and taking it out does no harm.",
    h: [
      ["Something blocks it", "It swells, and it can burst."],
      ["Waiting it out", "This is the one you do not wait with."],
    ],
    c: [
      [
        "Know the pattern",
        "Pain starts around your belly button, then moves to the lower right and stays there.",
      ],
      ["The cough test", "It gets worse when you cough, walk or press on it."],
      ["Do not cover it up", "If the pain keeps growing, get checked first."],
    ],
    r: "Severe belly pain, or belly pain with confusion, blotchy or very pale skin, or trouble breathing.",
    y: "Belly pain that slowly gets worse or moves to the lower right. Today, not tomorrow.",
    src: ["append"],
    p: "belly",
  },
  o_bladder: {
    key: "o_bladder",
    g: "o",
    w: "It stores your pee until you find a toilet. The muscles under it, your pelvic floor, keep the door closed.",
    h: [
      [
        "Bacteria from the outside",
        "Women get infections more often, their tube is shorter.",
      ],
      ["Smoking", "Coughing pushes on the door all day."],
      ["Drinking too little", "Strong pee makes it angry."],
    ],
    c: [
      [
        "Pelvic floor, men too",
        "Squeeze as if you stop pee and gas. Hold 2 seconds, relax, 10 times. Build up to 10 seconds.",
      ],
      [
        "Give it a few months",
        "That is how long it takes to feel the difference.",
      ],
      ["Drink until your pee is pale yellow", ""],
    ],
    r: "You cannot pee at all. Or someone with a urine infection is confused or very sleepy.",
    y: "It burns when you pee and you have a fever, or you are a man, or over 65.",
    v: "It burns or smells and your pee is cloudy, or you leak. It is common and it can be treated.",
    vt: "Ask a pharmacist or doctor if",
    src: ["uti", "pelvic", "belly"],
    p: "belly",
  },
  o_nerves: {
    key: "o_nerves",
    g: "o",
    w: "It carries orders from your brain and brings back every touch. Pull your hand off a hot pan, and the cord decided it before you did.",
    h: [
      ["Diving into shallow water", "And driving without a seat belt."],
      [
        "A slipped disc",
        "It can press on a nerve, then pain shoots down your leg or arm.",
      ],
    ],
    c: [
      [
        "Strong back, strong belly",
        "They protect the cable. Look in the Muscles tab.",
      ],
      ["Move often", "Nerves do not like one position for hours."],
      ["Sciatica? Keep walking", "It usually gets better in 4 to 6 weeks."],
    ],
    r: "Weak or numb in both legs, numb around your genitals or bottom, or you cannot pee or hold it.",
    y: "Your hands get clumsy, or your balance got worse since your neck started to hurt.",
    v: "Tingling, numbness or shooting pain does not get better after a few weeks.",
    src: ["sciat", "neck"],
    p: "back",
  },
  o_bones: {
    key: "o_bones",
    g: "o",
    w: "They hold you up, protect your organs and make your blood. Your body rebuilds them all the time, so they listen to how you live.",
    h: [
      ["Too little calcium and vitamin D", ""],
      ["Smoking and too much alcohol", ""],
      [
        "Menopause and age",
        "Bones get thinner, and you feel nothing until one breaks.",
      ],
    ],
    c: [
      [
        "Load them",
        "Stairs, jumping, dancing, weights. Swimming alone does not do it.",
      ],
      ["Calcium from food", "Milk, yoghurt, cheese, green vegetables."],
      ["Vitamin D", "Sun in summer, a supplement in winter."],
      ["Train your balance", "Stand on one leg while you brush your teeth."],
    ],
    r: "Severe pain after a fall or an injury.",
    y: "The pain after a fall does not get better.",
    v: "You are getting shorter, your back is rounding, or you broke a bone after a small fall.",
    src: ["osteo"],
    p: "hip",
  },
};

/**
 * The 14 pain guides from upstream guides.js (see GUIDE_BACK in places.ts for 'back').
 */
export const PAIN: Readonly<Record<Exclude<PainPlaceKey, 'back'>, PainGuide>> = {
  neck: {
    key: "neck",
    g: "p",
    w: "Usually a muscle that got tired or strained from one position. Most new neck pain settles within a few weeks.",
    d: [
      ["Move it every hour", "Small, slow turns. Do not wear a collar."],
      ["Warm or cold", "Whatever feels better, wrapped in a towel."],
      ["Phone up, not head down", "Bring the screen to your eyes."],
    ],
    e: [
      [
        "Small nod",
        "Sit tall, shoulders back. Nod your chin down, only the head moves. Hold, relax.",
      ],
      [
        "Ear to shoulder",
        "Slowly to the right, then to the left. The shoulder stays down.",
      ],
      ["Shoulder blade squeeze", "Pull them back and down, hold 5 seconds."],
    ],
    eNote: "Slow, no pushing. Stop if the pain gets worse.",
    k: [
      ["Screen at eye level", "A stack of books is enough."],
      ["Get up every half an hour", ""],
      ["One pillow", "High pillows bend your neck all night."],
    ],
    r: "It started after a serious accident, or you suddenly cannot move your arms or legs.",
    y: "Clumsy hands, weakness or numbness that gets worse, trouble with balance, or a severe headache with it.",
    v: "It hurts for weeks and does not get better, or you also feel ill.",
    src: ["neck", "cneck"],
    t: ["m_neck", "m_traps"],
  },
  head: {
    key: "head",
    g: "p",
    w: "Most headaches come from tight muscles, little sleep, dehydration or too much screen. They pass on their own.",
    d: [
      ["Drink water", ""],
      [
        "Lie down in a dark, quiet room",
        "Especially if light and noise hurt.",
      ],
      ["Loosen up", "Relax your jaw, drop your shoulders."],
      [
        "One painkiller, on time",
        "Paracetamol or ibuprofen, if they are safe for you. Many days in a row can cause headaches themselves.",
      ],
    ],
    e: [
      ["Temple massage", "Small circles for one minute, teeth apart."],
      ["Neck stretch", "Ear to shoulder, 20 seconds each side."],
      ["Eye break", "20 seconds looking far away."],
    ],
    eNote: "Slow, no pushing. Stop if the pain gets worse.",
    k: [
      ["Regular sleep and meals", ""],
      ["Less alcohol", ""],
      [
        "Write it down",
        "When, what you ate, how you slept. The pattern shows up fast.",
      ],
    ],
    r: "It is sudden and extremely painful, or comes with a seizure, a weak or numb face or body, confusion, vision loss, a stiff neck with fever, or after a hit to the head.",
    y: "Vision or eye problems, vomiting, worse when you cough or bend, or a sore scalp and jaw pain when you eat.",
    v: "You get them regularly, or they get worse.",
    src: ["head"],
    t: ["o_brain", "m_neck"],
  },
  jaw: {
    key: "jaw",
    g: "p",
    w: "You probably clench or grind your teeth, often at night. The muscle and the small joint in front of your ear get sore.",
    d: [
      ["Soft food", "Pasta, omelettes, soup."],
      ["Ice or heat", "In a towel, whichever feels better."],
      ["Teeth apart", "Lips closed, teeth not touching. All day."],
    ],
    e: [
      [
        "Massage",
        "Two fingers on the hard muscle at your cheek, slow circles.",
      ],
      [
        "Small opening",
        "Tongue on the roof of your mouth, open a little, close.",
      ],
    ],
    eNote: "Slow, no pushing. Stop if the pain gets worse.",
    k: [
      ["No gum, no pen caps, no nails", ""],
      ["Do not yawn wide", "Put a fist under your chin."],
      ["Ask your dentist about a night guard", ""],
    ],
    y: "You cannot eat or drink, your jaw locks, or the side of your head or scalp is tender.",
    v: "It clicks and hurts, or it does not get better at home.",
    src: ["jaw"],
    t: ["o_teeth"],
  },
  shoulder: {
    key: "shoulder",
    g: "p",
    w: "Often one of the four small muscles around the joint is irritated. It takes time, but it usually gets better with movement.",
    d: [
      ["Keep it moving", "Gently. Resting it completely makes it stiff."],
      ["Ice or heat", "Up to 20 minutes, in a towel."],
      ["Sleep with a pillow", "Under the sore arm."],
    ],
    e: [
      [
        "Hands up together",
        "Clasp your hands, let the good arm lift the sore one over your head.",
      ],
      ["Climb the wall", "Walk your fingers up a wall and down again."],
      [
        "Turn out",
        "Elbow at your side, bent. Turn the forearm out with a stick in both hands.",
      ],
      [
        "Side-lying turn",
        "Lie on your good side, towel under the elbow, lift a light weight.",
      ],
    ],
    eNote: "Slow, no pushing. Stop if the pain gets worse.",
    k: [
      ["Do the moves for 6 to 8 weeks", "Even when it feels better."],
      ["Train the back of your shoulder", ""],
      ["No heavy weights over your head for now", ""],
    ],
    r: "The shoulder pain comes with chest pain, sweating or trouble breathing.",
    y: "You cannot move your arm, it changed shape, it is numb, hot or cold, or it started after a fall.",
    v: "It gets worse, or it is no better after 2 weeks.",
    src: ["shoulder", "cshoulder"],
    t: ["m_shoulders", "m_traps"],
  },
  chest: {
    key: "chest",
    g: "p",
    w: "Most chest pain is not a heart attack. It can be a muscle, heartburn, or a panic attack. You cannot tell from a website, so check the red box first.",
    d: [
      ["Pain right now?", "Read the red box above. If one thing fits, call."],
      [
        "Hurts when you press or move",
        "Often a muscle or a rib. Rest it for a few days.",
      ],
      ["Burns after food", "Often heartburn. Look at the food pipe."],
    ],
    e: [],
    k: [
      ["150 minutes of movement a week", ""],
      ["Know your blood pressure", ""],
      ["Stop smoking", ""],
    ],
    v: "The pain comes and goes, or went away and still worries you.",
    src: ["chest", "hattack"],
    t: ["o_heart", "o_gullet", "m_chest"],
  },
  upback: {
    key: "upback",
    g: "p",
    w: "The muscles between your shoulder blades were stretched over a desk for hours. They are tired, and usually nothing is broken.",
    d: [
      ["Stand up", "Ten minutes of walking."],
      ["Heat", "A warm pack in a towel for 20 minutes."],
      ["Tennis ball", "Between you and the wall, roll slowly."],
    ],
    e: [
      ["Shoulder blade squeeze", "Hold 5 seconds, 10 times."],
      [
        "Open the book",
        "Lie on your side, knees bent, open the top arm to the other side.",
      ],
      ["Hug yourself", "Round your upper back and breathe in."],
    ],
    eNote: "Slow, no pushing. Stop if the pain gets worse.",
    k: [
      ["Screen higher, chair closer", ""],
      ["Two pulls for every push", "Rows and pull-downs."],
      ["Change your position often", "The next position is the best one."],
    ],
    r: "It came suddenly with chest pain, or you struggle to breathe.",
    y: "You have a fever or feel ill, or it started after an accident.",
    v: "It does not go away in a few weeks, it is worse at night, or you lose weight without trying. Pain that stays between the shoulders should be checked.",
    src: ["back", "lung"],
    t: ["m_traps", "m_lats"],
  },
  belly: {
    key: "belly",
    g: "p",
    w: "Mostly gas, food, constipation or a bug, and it goes away in a day or two. Where it hurts is a clue.",
    d: [
      ["Drink in small sips", ""],
      ["Warmth", "A warm bottle in a towel on your belly."],
      ["Easy food", "Rice, toast, bananas, when you feel like it."],
      [
        "Watch where it goes",
        "Pain that moves to the lower right needs a doctor today.",
      ],
    ],
    e: [
      ["Walk for 10 minutes", "It gets gas moving."],
      ["Knees to chest", "On your back, hug them, breathe."],
    ],
    eNote: "Slow, no pushing. Stop if the pain gets worse.",
    k: [
      ["Eat slower", ""],
      ["30 g of fibre a day", "Add it slowly."],
      ["Wash your hands", "Half of all stomach bugs end there."],
    ],
    r: "It is sudden and severe, you vomit blood or something like ground coffee, your poo is black and sticky, you cannot pee, poo or fart, or you struggle to breathe.",
    y: "It suddenly gets much worse, you are pregnant, there is blood in your poo, or vomiting or diarrhoea lasts for days.",
    v: "Pain or bloating keeps coming back, or you feel a lump.",
    src: ["belly", "append"],
    t: ["o_stomach", "o_appendix", "o_largebowel"],
  },
  elbow: {
    key: "elbow",
    g: "p",
    w: "The tendons that lift your wrist got overloaded. Mouse, tools, a weekend of painting. It is slow to heal, but it heals.",
    d: [
      ["Stop what makes it worse", "For a while, or do less of it."],
      ["Cold or warm pack", "20 minutes, every 2 to 3 hours."],
      [
        "Gel",
        "An anti-inflammatory gel on the sore spot, if it is safe for you.",
      ],
    ],
    e: [
      [
        "Wrist down stretch",
        "Arm straight, bend the wrist down with the other hand, 20 seconds.",
      ],
      [
        "Wrist lift",
        "Forearm on a table, palm down, light weight. Lift, lower slowly.",
      ],
      ["Hammer turn", "Hold a hammer, turn your palm up and down."],
    ],
    eNote: "Slow, no pushing. Stop if the pain gets worse.",
    k: [
      ["Change your mouse hand sometimes", ""],
      ["Lift with palms up", ""],
      ["Stronger forearms", "Slowly, once the pain is gone."],
    ],
    y: "The elbow is hot, swollen or changed shape, or you cannot move it after a fall.",
    v: "It still hurts after 2 weeks of rest and care.",
    src: ["elbow", "celbow"],
    t: ["m_forearms"],
  },
  wrist: {
    key: "wrist",
    g: "p",
    w: "Tingling in the thumb and first fingers means the nerve in your wrist is squeezed. A dull ache after typing is usually just overuse.",
    d: [
      ["Rest it from typing", ""],
      ["Ice", "20 minutes in a towel, every 2 to 3 hours."],
      [
        "Splint at night",
        "Keeps the wrist straight. It can take up to 6 weeks to help.",
      ],
      ["Take off your rings", "If the hand is swollen."],
    ],
    e: [
      ["Wrist bends", "Slowly up and down, 10 times."],
      ["Fist and fan", "Make a fist, then spread your fingers wide."],
      ["Thumb touch", "Touch every fingertip with your thumb."],
    ],
    eNote: "Slow, no pushing. Stop if the pain gets worse.",
    k: [
      ["Straight wrists when you type", ""],
      ["Phone in both hands", ""],
      ["Short breaks", "Every half an hour."],
    ],
    r: "The bone sticks out, or your hand is numb, blue or cold after an injury.",
    y: "You heard a snap, cannot move it or hold things, it changed shape, or you have a fever with it.",
    v: "No better after 2 weeks, or the tingling stays.",
    src: ["wrist", "carpal"],
    t: ["m_forearms"],
  },
  hip: {
    key: "hip",
    g: "p",
    w: "Muscles and tendons around the hip get tight from sitting and sore from sudden sport. In older age it can be worn cartilage.",
    d: [
      ["Keep walking", "Shorter, slower."],
      ["Ice", "20 minutes in a towel, every 2 to 3 hours."],
      ["Soft shoes", "With a thick sole."],
    ],
    e: [
      ["Bridge", "On your back, lift your hips, 10 times."],
      ["Figure four", "Ankle on the other knee, pull the leg to you."],
      ["Kneeling hip stretch", "Hips forward, 30 seconds each side."],
    ],
    eNote: "Slow, no pushing. Stop if the pain gets worse.",
    k: [
      ["Stand up every half an hour", ""],
      ["Strong glutes", "Twice a week."],
      [
        "Lose extra weight if you have some",
        "Every kilo counts for the joint.",
      ],
    ],
    r: "Severe pain after a fall, you cannot stand on the leg, or it is numb after an injury.",
    y: "Sudden severe pain without an injury, a hot swollen hip, or hip pain with fever.",
    v: "It stops your day or your sleep, lasts over 2 weeks, or your hip is stiff for more than 30 minutes every morning.",
    src: ["hip"],
    t: ["m_glutes", "m_hipflex"],
  },
  thigh: {
    key: "thigh",
    g: "p",
    w: "Usually a pulled muscle. A small one heals in days, a big one needs weeks.",
    d: [
      ["Stop and rest", "For the first 2 to 3 days."],
      ["Ice", "20 minutes in a towel, every 2 to 3 hours."],
      ["Bandage and leg up", ""],
      ["No heat, no massage, no alcohol", "For the first days."],
    ],
    e: [
      [
        "Gentle bends",
        "After a few days, bend and straighten the knee without pain.",
      ],
      ["Bridge", "When walking feels normal again."],
      ["Light stretch", "Never into pain."],
    ],
    eNote: "Slow, no pushing. Stop if the pain gets worse.",
    k: [
      ["Warm up before you sprint", ""],
      ["Train the back of the leg", "Not only the front."],
      ["Come back slowly", "Too early is how it tears again."],
    ],
    r: "You heard a crack, or the leg is numb, cold or a strange shape.",
    y: "It hurts to stand or walk, there is a lot of swelling or bruising, or one leg is swollen and throbbing without an injury.",
    v: "It does not get better at home.",
    src: ["ham", "strain", "dvt"],
    t: ["m_hams", "m_quads", "m_adductors"],
  },
  knee: {
    key: "knee",
    g: "p",
    w: "Overuse, a twist, or cartilage that got older. Painless clicking is normal.",
    d: [
      ["Take the load off", "No long standing, no deep squats today."],
      ["Ice", "20 minutes in a towel, every 2 to 3 hours."],
      [
        "Painkillers",
        "Paracetamol or ibuprofen gel, if they are safe for you.",
      ],
    ],
    e: [
      [
        "Straight leg lift",
        "On your back, lift one straight leg 10 to 15 cm and hold.",
      ],
      ["Sit to stand", "From a chair, slowly, without hands."],
      ["Step up", "One low step, the knee stays behind your toes."],
      ["Hamstring stretch", "Sit, straighten one leg, back straight."],
    ],
    eNote: "Slow, no pushing. Stop if the pain gets worse.",
    k: [
      ["Strong thighs", "The best knee protection there is."],
      ["Lose extra weight if you have some", ""],
      ["New running shoes in time", ""],
    ],
    r: "You heard a crack, or the knee has changed shape after an injury.",
    y: "You cannot stand on it, it locks or gives way, it is very swollen, or it is hot and you have a fever.",
    v: "It does not get better within a few weeks.",
    src: ["knee", "cknee"],
    t: ["m_quads", "m_hams"],
  },
  calf: {
    key: "calf",
    g: "p",
    w: "A cramp is a muscle that will not let go. A sore shin after running is usually shin splints from too much, too soon.",
    d: [
      ["Cramp now", "Pull your toes to you and hold. Then rub the muscle."],
      ["Sore shin", "Rest from running, ice for 20 minutes in a towel."],
      ["Swap the sport", "Bike or swimming until it calms down."],
    ],
    e: [
      [
        "Wall stretch",
        "Hands on the wall, heel down. Hold, repeat for 5 minutes, 3 times a day.",
      ],
      ["Heel raises", "Slowly up and down, when it no longer hurts."],
      ["Ankle circles", "Both ways."],
    ],
    eNote: "Slow, no pushing. Stop if the pain gets worse.",
    k: [
      ["Stretch before bed", "It can mean fewer night cramps."],
      ["Run on softer ground", ""],
      ["Add distance slowly", ""],
    ],
    r: "Your leg is swollen and painful and you have chest pain or trouble breathing.",
    y: "One calf is swollen, throbbing, warm or changed colour. It can be a blood clot.",
    v: "Cramps wake you up often, last over 10 minutes, or your shin does not get better.",
    src: ["cramp", "shin", "dvt"],
    t: ["m_calves", "m_shins"],
  },
  foot: {
    key: "foot",
    g: "p",
    w: "Sharp pain in the heel with the first steps of the day is usually plantar fasciitis. After a twist it is usually a sprain.",
    d: [
      ["Rest and raise it", ""],
      ["Ice", "20 minutes in a towel, every 2 to 3 hours."],
      [
        "Good shoes, also at home",
        "No flip-flops, no bare feet on hard floors.",
      ],
      ["Soft insoles or heel pads", ""],
    ],
    e: [
      ["Ball roll", "Tennis ball under the arch, heel to toes, 2 minutes."],
      [
        "Towel stretch",
        "Sit, towel around the front of your foot, pull to you.",
      ],
      ["Wall stretch", "Heel down, 20 seconds, both legs."],
      ["Toe curls", "Bend and relax your toes."],
    ],
    eNote: "Slow, no pushing. Stop if the pain gets worse.",
    k: [
      ["Stretch your calves", "Tight calves pull on the heel."],
      ["Lose extra weight if you have some", ""],
      ["Change old shoes", ""],
    ],
    r: "You heard a crack, the foot points the wrong way, or it is numb, blue or cold.",
    y: "You cannot walk or stand on your toes, or the ankle changed shape.",
    v: "No better after 2 weeks, tingling, or you have diabetes and your foot hurts.",
    src: ["heel", "ankle", "strain", "cfoot"],
    t: ["m_calves"],
  },
};

/** All 15 pain guides (GUIDE_BACK + 14 PAIN guides). */
export const ALL_PAIN_GUIDES: Readonly<Record<PainPlaceKey, PainGuide>> = {
  back: GUIDE_BACK,
  ...PAIN,
};

/** Combined lookup map of all 56 complete guides (15 pain + 18 muscle + 23 organ). */
export const GUIDES: Readonly<Record<PlaceKey, BodyGuide>> = {
  ...ALL_PAIN_GUIDES,
  ...MUS,
  ...ORG,
};
